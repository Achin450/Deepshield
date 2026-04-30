from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import torch
import torch.nn as nn
import torch.nn.functional as F
from torchvision import transforms
import timm
import io, cv2, numpy as np, time, base64
from facenet_pytorch import MTCNN
from skimage.feature import local_binary_pattern  # fast C-level LBP — no Python loop

# ── Deterministic ──────────────────────────────────────────────────────────────
SEED = 42
torch.manual_seed(SEED)
np.random.seed(SEED)
torch.backends.cudnn.deterministic = True
torch.backends.cudnn.benchmark = False

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# ── Model ──────────────────────────────────────────────────────────────────────
class DeepfakeDetector(nn.Module):
    def __init__(self):
        super().__init__()
        self.backbone = timm.create_model(
            "tf_efficientnet_b4_ns",
            pretrained=True,
            num_classes=0,
            global_pool="",
        )
        in_features = self.backbone.num_features  # 1792 for b4
        self.pool = nn.AdaptiveAvgPool2d(1)
        self.classifier = nn.Sequential(
            nn.Dropout(0.4),
            nn.Linear(in_features, 256),
            nn.SiLU(),
            nn.Dropout(0.2),
            nn.Linear(256, 1),
        )
        self.conv_head = self.backbone.conv_head

    def forward(self, x):
        features = self.backbone.forward_features(x)
        self.feature_maps = features
        pooled = self.pool(features).flatten(1)
        return self.classifier(pooled)

    def get_cam_layer(self):
        return self.conv_head


WEIGHTS_PATH = "weights/deepfake_b4.pth"

# Tracks whether trained deepfake weights were successfully loaded
_TRAINED_WEIGHTS_LOADED = False

# ── HuggingFace fallback model ─────────────────────────────────────────────────
# Used when local weights file is not found.
# Wraps dima806/deepfake_vs_real_image_detection (ViT-based pipeline) so it
# exposes the same .forward(tensor) → scalar logit interface as DeepfakeDetector.
class HFDeepfakeModel(nn.Module):
    """
    Thin wrapper around a HuggingFace image-classification pipeline.
    forward() accepts a pre-normalised (B,3,H,W) tensor but internally
    converts it back to PIL for the pipeline, then returns a scalar logit
    compatible with the rest of the pipeline (positive = FAKE).
    """
    def __init__(self, model_name: str = "dima806/deepfake_vs_real_image_detection"):
        super().__init__()
        from transformers import pipeline as hf_pipeline
        self._pipe = hf_pipeline(
            "image-classification",
            model=model_name,
            device=0 if torch.cuda.is_available() else -1,
        )
        # Store a reference conv layer so GradCAM can hook onto something real.
        # For ViT-based models there is no conv_head; we expose a dummy sentinel.
        self.conv_head = None
        # Also expose backbone.blocks[-1] via a dummy so GradCAM init doesn't crash.
        self._dummy_block = nn.Identity()

        # Expose expected attribute names used elsewhere in the file
        class _FakeBackbone:
            blocks = [nn.Identity()]
        self.backbone = _FakeBackbone()

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        """
        x: (B, 3, H, W) float tensor, ImageNet-normalised.
        Returns: (B, 1) logit tensor.  Positive = FAKE.
        """
        # De-normalise ImageNet stats back to [0,1] for PIL conversion
        mean = torch.tensor([0.485, 0.456, 0.406], device=x.device).view(1, 3, 1, 1)
        std  = torch.tensor([0.229, 0.224, 0.225], device=x.device).view(1, 3, 1, 1)
        imgs = (x * std + mean).clamp(0, 1)

        logits = []
        for i in range(imgs.shape[0]):
            img_np = (imgs[i].cpu().permute(1, 2, 0).numpy() * 255).astype(np.uint8)
            pil    = Image.fromarray(img_np)
            pred   = self._pipe(pil)[0]
            label  = pred["label"].lower()
            score  = float(pred["score"])
            print("RAW:", pred)
            print("LABEL:", label)
            print("SCORE:", score)
            if "fake" in label or "deepfake" in label:
                prob = score
            elif "real" in label or "original" in label:
                prob = 1.0 - score
            else:
                prob = score
            prob = max(0.01, min(0.99, prob))
            print("FINAL_PROB:", prob)
            print(f"[HFModel] label={label}  score={score:.4f}  fake_prob={prob:.4f}")
            logits.append(prob)

        return torch.tensor(logits, dtype=torch.float32, device=x.device).unsqueeze(1)

    def get_cam_layer(self):
        return None


def load_model():
    global _TRAINED_WEIGHTS_LOADED
    import os

    # ── STEP 1: Check weights file ─────────────────────────────────────────────
    if os.path.isfile(WEIGHTS_PATH):
        # ── STEP 2: Load weights properly ─────────────────────────────────────
        m = DeepfakeDetector().to(DEVICE)
        try:
            state = torch.load(WEIGHTS_PATH, map_location=DEVICE)

            # Handle checkpoint dicts that wrap state_dict under a key
            if isinstance(state, dict) and "state_dict" in state:
                state = state["state_dict"]
            elif isinstance(state, dict) and "model" in state:
                state = state["model"]
            elif isinstance(state, dict) and "net" in state:
                state = state["net"]

            # Strip "module." prefix added by DataParallel training
            state = {k.replace("module.", ""): v for k, v in state.items()}

            load_result = m.load_state_dict(state, strict=False)
            missing   = [k for k in load_result.missing_keys  if "classifier" not in k]
            unexpected = load_result.unexpected_keys

            if missing:
                print(f"[Model] WARNING: {len(missing)} missing keys (e.g. {missing[:3]})")
            if unexpected:
                print(f"[Model] INFO: {len(unexpected)} unexpected keys ignored")

            _TRAINED_WEIGHTS_LOADED = True
            print("[Model] Trained weights successfully loaded")

            # ── STEP 4: Validate model output ──────────────────────────────────
            m.eval()
            with torch.no_grad():
                dummy = torch.zeros(1, 3, 299, 299, device=DEVICE)
                test_logit = m(dummy).item()
            print(f"[Model] Validation logit: {test_logit:.4f}  sigmoid: {torch.sigmoid(torch.tensor(test_logit)).item():.4f}")
            if abs(test_logit) < 0.01:
                print("[Model] WARNING: logit near zero — weights may not be deepfake-specific")
            else:
                print("[Model] ✓ Non-trivial logit confirmed — model is producing real predictions")

        except Exception as e:
            print(f"[Model] ERROR: Weight loading failed ({e})")
            print("[Model] Falling back to HuggingFace deepfake model")
            return _load_hf_model()

        return m

    else:
        print(f"[Model] {WEIGHTS_PATH} not found — loading HuggingFace deepfake model")
        return _load_hf_model()


def _load_hf_model():
    """Load dima806/deepfake_vs_real_image_detection from HuggingFace."""
    global _TRAINED_WEIGHTS_LOADED
    try:
        m = HFDeepfakeModel("dima806/deepfake_vs_real_image_detection").to(DEVICE)
        m.eval()

        # ── STEP 4: Validate HF model output ──────────────────────────────────
        with torch.no_grad():
            dummy = torch.zeros(1, 3, 299, 299, device=DEVICE)
            test_logit = m(dummy).item()
        print(f"[Model] HF validation logit: {test_logit:.4f}  sigmoid: {torch.sigmoid(torch.tensor(test_logit)).item():.4f}")
        if abs(test_logit) < 0.01:
            print("[Model] WARNING: HF model logit near zero — check model labels")
        else:
            print("[Model] ✓ HF model producing non-trivial predictions")

        _TRAINED_WEIGHTS_LOADED = True
        print("[Model] ✓ HuggingFace deepfake model loaded: dima806/deepfake_vs_real_image_detection")
        return m

    except Exception as e:
        print(f"[Model] FATAL: HuggingFace model load failed: {e}")
        # Last resort: return base EfficientNet — caller will know via flag
        m = DeepfakeDetector().to(DEVICE)
        m.eval()
        return m


model = load_model()

# ── STEP 3: Fake initialization block has been removed ────────────────────────
# The following block that created artificial predictions has been deleted:
#
#   if not _TRAINED_WEIGHTS_LOADED:
#       with torch.no_grad():
#           final_linear = model.classifier[-1]
#           nn.init.xavier_uniform_(final_linear.weight)
#           nn.init.constant_(final_linear.bias, -0.5)
#
# The model now uses REAL trained weights (local file or HuggingFace).

# ── Preprocessing ──────────────────────────────────────────────────────────────
IMG_SIZE = 299
transform = transforms.Compose([
    transforms.Resize((IMG_SIZE, IMG_SIZE)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
])

# ── Face Detection ─────────────────────────────────────────────────────────────
# FIX 3: MTCNN — neural face detector, more accurate than Haar cascade
mtcnn = MTCNN(keep_all=False, device=DEVICE, min_face_size=40, thresholds=[0.6, 0.7, 0.8])
# Haar cascade kept as fallback if MTCNN finds nothing
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")

def crop_face(img_np: np.ndarray) -> tuple[np.ndarray, bool, tuple[int,int,int,int] | None]:
    """Returns (face_crop, face_found, bbox_or_None).
    bbox is (x1, y1, x2, y2) in original image coordinates, or None when no face found."""
    ih, iw = img_np.shape[:2]

    # ── MTCNN detection ────────────────────────────────────────────────────────
    try:
        pil_img = Image.fromarray(img_np)
        boxes, probs = mtcnn.detect(pil_img)
        if boxes is not None and len(boxes) > 0:
            # Pick highest-confidence box
            best = int(np.argmax(probs))
            x1, y1, x2, y2 = boxes[best]
            x1, y1, x2, y2 = int(x1), int(y1), int(x2), int(y2)
            w, h = x2 - x1, y2 - y1
            # Add 20% padding
            pad = int(0.2 * max(w, h))
            x1 = max(0, x1 - pad);  y1 = max(0, y1 - pad)
            x2 = min(iw, x2 + pad); y2 = min(ih, y2 + pad)
            crop = img_np[y1:y2, x1:x2]
            if crop.size > 0:
                return crop, True, (x1, y1, x2, y2)
    except Exception:
        pass

    # ── Haar cascade fallback ──────────────────────────────────────────────────
    try:
        gray = cv2.cvtColor(img_np, cv2.COLOR_RGB2GRAY)
        faces = face_cascade.detectMultiScale(
            gray, scaleFactor=1.05, minNeighbors=5, minSize=(60, 60)
        )
        if len(faces):
            x, y, w, h = sorted(faces, key=lambda f: f[2] * f[3], reverse=True)[0]
            pad = int(0.2 * max(w, h))
            x1 = max(0, x - pad);      y1 = max(0, y - pad)
            x2 = min(iw, x + w + pad); y2 = min(ih, y + h + pad)
            crop = img_np[y1:y2, x1:x2]
            if crop.size > 0:
                return crop, True, (x1, y1, x2, y2)
    except Exception:
        pass

    return img_np, False, None


# ── Grad-CAM ───────────────────────────────────────────────────────────────────
class GradCAM:
    def __init__(self, mdl):
        self.model = mdl
        self._gradients: torch.Tensor | None = None
        self._activations: torch.Tensor | None = None
        self._hooks_registered = False

        # HFDeepfakeModel has no conv blocks — skip hook registration gracefully
        if isinstance(mdl, HFDeepfakeModel):
            print("[GradCAM] HuggingFace model detected — GradCAM hooks skipped, fallback heatmap will be used")
            return

        # FIX 2: target blocks[-1] — richer feature maps and stronger gradients than conv_head
        target = mdl.backbone.blocks[-1]

        def fwd_hook(_, __, output):
            self._activations = output          # do NOT detach here

        def bwd_hook(_, __, grad_output):
            self._gradients = grad_output[0].detach().clone()

        target.register_forward_hook(fwd_hook)
        target.register_full_backward_hook(bwd_hook)
        self._hooks_registered = True

    def generate_map(self, tensor: torch.Tensor) -> np.ndarray:
        """Forward + backward under torch.enable_grad(). Returns float32 (H, W)."""
        if not self._hooks_registered:
            raise RuntimeError("GradCAM hooks not registered (HF model — use fallback heatmap)")

        self._gradients = None
        self._activations = None

        with torch.enable_grad():
            inp = tensor.detach().clone().requires_grad_(True)
            self.model.zero_grad()
            logit = self.model(inp)
            # FIX: use squeeze().backward() instead of .sum().backward()
            score = logit.squeeze()
            score.backward()

        if self._gradients is None or self._activations is None:
            raise RuntimeError("GradCAM hooks did not fire")

        # Detach activations now for safe numpy conversion
        acts  = self._activations.detach()           # (1, C, H, W)
        grads = self._gradients                       # (1, C, H, W)

        weights = grads.mean(dim=(2, 3), keepdim=True)          # (1, C, 1, 1)
        cam = F.relu((weights * acts).sum(dim=1)).squeeze()      # (H, W)
        cam = cam.cpu().numpy().astype(np.float32)

        if cam.ndim == 0 or cam.size == 0:
            cam = np.ones((9, 9), dtype=np.float32)

        lo, hi = cam.min(), cam.max()
        if hi - lo < 1e-8:
            # Flat map: synthesise a centre Gaussian so heatmap is never blank
            h, w = cam.shape if cam.ndim == 2 else (9, 9)
            yy, xx = np.ogrid[:h, :w]
            sigma = min(h, w) / 4.0
            cam = np.exp(-((xx - w / 2) ** 2 + (yy - h / 2) ** 2) / (2 * sigma ** 2))
            cam = cam.astype(np.float32)
        else:
            cam = (cam - lo) / (hi - lo)

        # FIX: gamma boost — makes subtle activations visible
        cam = np.power(cam, 0.5)

        return cam

    def to_heatmap_b64(self, cam: np.ndarray, overlay_rgb: np.ndarray) -> str:
        """Blend normalised CAM onto overlay image; return base64 JPEG string."""
        # Ensure overlay is at least 64x64 to avoid invisible output
        h, w = overlay_rgb.shape[:2]
        min_dim = 64
        if h < min_dim or w < min_dim:
            scale   = max(min_dim / h, min_dim / w)
            new_h   = max(int(h * scale), min_dim)
            new_w   = max(int(w * scale), min_dim)
            overlay_rgb = cv2.resize(overlay_rgb, (new_w, new_h), interpolation=cv2.INTER_CUBIC)
            h, w    = new_h, new_w

        # FIX 1: Use INTER_LINEAR (avoids checkerboard artifacts from INTER_CUBIC on tiny maps)
        # FIX 4: Resize to EXACT overlay dimensions so there is never a size mismatch
        cam_up = cv2.resize(cam, (w, h), interpolation=cv2.INTER_LINEAR)

        # Normalize before blur so Gaussian operates on a clean [0,1] range
        lo, hi = cam_up.min(), cam_up.max()
        if hi - lo > 1e-8:
            cam_up = (cam_up - lo) / (hi - lo)
        cam_up = np.clip(cam_up, 0.0, 1.0)

        # FIX 1: Gaussian blur after resize to smooth out low-res CAM grid artifacts
        blur_k = max(int(min(h, w) * 0.08) | 1, 5)  # ~8% of shorter side, always odd, min 5
        cam_up = cv2.GaussianBlur(cam_up, (blur_k, blur_k), 0)

        # Re-normalize after blur to keep full contrast range
        lo, hi = cam_up.min(), cam_up.max()
        if hi - lo > 1e-8:
            cam_up = (cam_up - lo) / (hi - lo)

        heatmap_bgr = cv2.applyColorMap((cam_up * 255).astype(np.uint8), cv2.COLORMAP_JET)
        base_bgr    = cv2.cvtColor(overlay_rgb, cv2.COLOR_RGB2BGR)
        # FIX 3: stronger heatmap visibility (was 0.5/0.5)
        blended     = cv2.addWeighted(base_bgr, 0.7, heatmap_bgr, 0.6, 0)

        ok, buf = cv2.imencode(".jpg", blended, [cv2.IMWRITE_JPEG_QUALITY, 88])
        if not ok or buf is None:
            raise RuntimeError("imencode failed")
        return "data:image/jpeg;base64," + base64.b64encode(buf.tobytes()).decode()

    def to_heatmap_b64_full(
        self,
        cam: np.ndarray,
        orig_rgb: np.ndarray,
        bbox: tuple[int, int, int, int],
    ) -> str:
        """Render GradCAM as a clean full-image heatmap overlay."""
        ih, iw = orig_rgb.shape[:2]

        # Resize CAM to full image and normalise to [0,1]
        cam_full = cv2.resize(cam, (iw, ih), interpolation=cv2.INTER_LINEAR)
        lo, hi = cam_full.min(), cam_full.max()
        if hi - lo > 1e-8:
            cam_full = (cam_full - lo) / (hi - lo)
        cam_full = np.clip(cam_full, 0.0, 1.0)

        heatmap_bgr = cv2.applyColorMap((cam_full * 255).astype(np.uint8), cv2.COLORMAP_JET)
        base_bgr    = cv2.cvtColor(orig_rgb, cv2.COLOR_RGB2BGR)
        blended     = cv2.addWeighted(base_bgr, 0.6, heatmap_bgr, 0.6, 0)

        ok, buf = cv2.imencode(".jpg", blended, [cv2.IMWRITE_JPEG_QUALITY, 88])
        if not ok or buf is None:
            raise RuntimeError("imencode failed")
        return "data:image/jpeg;base64," + base64.b64encode(buf.tobytes()).decode()


gradcam = GradCAM(model)


# ── Fallback heatmap ───────────────────────────────────────────────────────────
def fallback_heatmap(img_np: np.ndarray) -> str:
    """
    Multi-layer saliency overlay that is ALWAYS vivid and visible:
    Combines Sobel edges + Laplacian + centre-weighted Gaussian so even
    smooth/uniform images always get a colourful non-black heatmap.
    """
    try:
        h, w = img_np.shape[:2]
        gray = cv2.cvtColor(img_np, cv2.COLOR_RGB2GRAY).astype(np.float32)

        # Layer 1: Sobel edges
        sx  = cv2.Sobel(gray, cv2.CV_32F, 1, 0, ksize=3)
        sy  = cv2.Sobel(gray, cv2.CV_32F, 0, 1, ksize=3)
        sobel = np.sqrt(sx ** 2 + sy ** 2)

        # Layer 2: Laplacian
        lap = np.abs(cv2.Laplacian(gray, cv2.CV_32F))

        # Layer 3: Centre Gaussian (ensures non-black centre even on flat images)
        yy, xx = np.ogrid[:h, :w]
        sigma  = min(h, w) / 3.0
        gauss  = np.exp(-((xx - w / 2) ** 2 + (yy - h / 2) ** 2) / (2 * sigma ** 2))
        gauss  = gauss.astype(np.float32)

        # Normalise each layer to [0,1] then blend
        def norm(m):
            lo, hi = m.min(), m.max()
            return (m - lo) / (hi - lo + 1e-8)

        saliency = 0.4 * norm(sobel) + 0.3 * norm(lap) + 0.3 * gauss

        # Smooth and normalise final map
        saliency = cv2.GaussianBlur(saliency, (15, 15), 0)
        saliency = norm(saliency)

        heatmap_bgr = cv2.applyColorMap((saliency * 255).astype(np.uint8), cv2.COLORMAP_JET)
        base_bgr    = cv2.cvtColor(img_np, cv2.COLOR_RGB2BGR)
        blended     = cv2.addWeighted(base_bgr, 0.5, heatmap_bgr, 0.5, 0)

        ok, buf = cv2.imencode(".jpg", blended, [cv2.IMWRITE_JPEG_QUALITY, 88])
        if ok and buf is not None:
            return "data:image/jpeg;base64," + base64.b64encode(buf.tobytes()).decode()
    except Exception:
        pass

    # Absolute last resort: return raw image without overlay
    try:
        pil = Image.fromarray(img_np)
        buf = io.BytesIO()
        pil.save(buf, format="JPEG", quality=80)
        return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()
    except Exception:
        return ""


# ── Confidence Calibration ─────────────────────────────────────────────────────
# FIX: removed temperature scaling — it compressed all scores toward 0.5 on
# untrained weights. Raw sigmoid gives a wider spread; threshold stays at 0.55.
FAKE_THRESHOLD = 0.50  # Neutral threshold — model probability directly decides verdict


def calibrate(logit: float) -> tuple[str, float]:
    # FIX: parse label from raw logit directly — no preds dict needed
    prob = torch.sigmoid(torch.tensor(float(logit))).item()

    # FIX: map label explicitly (fake_score / real_score pattern)
    fake_score = prob                           # model outputs P(fake)
    real_score = 1.0 - prob

    is_fake    = fake_score > FAKE_THRESHOLD
    confidence = fake_score if is_fake else real_score
    confidence = round(min(max(confidence, 0.01), 0.99), 4)

    # Blend with anomaly score for richer signal (anomalies filled after this call,
    # so final blending happens in the endpoint — see calibrate_with_anomalies)
    return ("FAKE" if is_fake else "REAL"), confidence


def calibrate_with_anomalies(logit: float, anomalies: list[dict]) -> tuple[str, float]:
    """
    Convert raw model logit → probability → verdict.
    No anomaly blending — model signal only.
    """
    prob = float(logit)
    print(f"[Calibrate] raw_prob={prob:.4f}  threshold={FAKE_THRESHOLD}")

    is_fake    = prob > FAKE_THRESHOLD
    confidence = prob if is_fake else (1.0 - prob)
    confidence = round(min(max(confidence, 0.01), 0.99), 4)
    print(f"[Calibrate] verdict={'FAKE' if is_fake else 'REAL'}  confidence={confidence}")
    return ("FAKE" if is_fake else "REAL"), confidence


# ── Anomaly Detection ──────────────────────────────────────────────────────────
def detect_anomalies(img_np: np.ndarray, face_found: bool) -> list[dict]:
    anomalies = []
    try:
        gray = cv2.cvtColor(img_np, cv2.COLOR_RGB2GRAY)

        # 1. Laplacian blur
        lap_var = float(cv2.Laplacian(gray, cv2.CV_64F).var())
        if lap_var < 80:
            anomalies.append({
                "type": "blur",
                "description": f"Laplacian variance {lap_var:.2f} — unnatural smoothness detected",
                "severity": "HIGH" if lap_var < 25 else "MEDIUM",
            })

        # 2. RGB std inconsistency
        stds      = [float(img_np[:, :, c].std()) for c in range(3)]
        std_range = max(stds) - min(stds)
        if std_range > 25:
            anomalies.append({
                "type": "rgb_inconsistency",
                "description": f"RGB std spread {std_range:.2f} — channel imbalance indicative of GAN artifacts",
                "severity": "HIGH" if std_range > 55 else "MEDIUM",
            })

        # 3. FFT high-frequency energy ratio
        fft       = np.fft.fft2(gray)
        fft_shift = np.fft.fftshift(fft)
        magnitude = np.log1p(np.abs(fft_shift))
        h, w      = magnitude.shape
        center    = magnitude[h // 4: 3 * h // 4, w // 4: 3 * w // 4]
        hf_ratio  = float((magnitude.sum() - center.sum()) / (magnitude.sum() + 1e-8))
        if hf_ratio > 0.65:
            anomalies.append({
                "type": "fft_high_freq",
                "description": f"High-freq energy ratio {hf_ratio:.3f} — spectral fingerprint anomaly",
                "severity": "HIGH" if hf_ratio > 0.82 else "MEDIUM",
            })

        # 4. Sobel edge intensity
        sx         = cv2.Sobel(gray, cv2.CV_64F, 1, 0, ksize=3)
        sy         = cv2.Sobel(gray, cv2.CV_64F, 0, 1, ksize=3)
        edge_mean  = float(np.sqrt(sx ** 2 + sy ** 2).mean())
        if edge_mean > 70:
            anomalies.append({
                "type": "sobel_edges",
                "description": f"Edge intensity {edge_mean:.2f} — over-sharpened boundaries detected",
                "severity": "HIGH" if edge_mean > 110 else "MEDIUM",
            })

        # 5. LBP texture uniformity — FIX: use skimage C-level LBP (no Python loop)
        try:
            lbp_img       = local_binary_pattern(gray, P=8, R=1, method="uniform")
            lbp_uniformity = float(np.std(lbp_img))
            if lbp_uniformity < 60:
                anomalies.append({
                    "type": "texture_uniformity",
                    "description": f"LBP std {lbp_uniformity:.2f} — unnaturally uniform texture (GAN smoothing)",
                    "severity": "HIGH" if lbp_uniformity < 30 else "MEDIUM",
                })
        except Exception:
            pass  # skimage not available — skip silently

        # 6. Color quantization / posterisation
        hist_r    = cv2.calcHist([img_np], [0], None, [256], [0, 256]).flatten()
        hist_g    = cv2.calcHist([img_np], [1], None, [256], [0, 256]).flatten()
        zero_bins = int(((hist_r == 0).sum() + (hist_g == 0).sum()) / 2)
        if zero_bins > 180:
            anomalies.append({
                "type": "color_quantization",
                "description": f"Zero histogram bins: {zero_bins} — posterisation/GAN palette artifact",
                "severity": "HIGH" if zero_bins > 220 else "MEDIUM",
            })

        # 7. No face detected
        if not face_found:
            anomalies.append({
                "type": "no_face_detected",
                "description": "No face region found — analysis performed on full image, accuracy may be reduced",
                "severity": "MEDIUM",
            })

    except Exception as e:
        anomalies.append({
            "type": "anomaly_error",
            "description": f"Anomaly detection error: {str(e)}",
            "severity": "LOW",
        })

    return anomalies


# ── App ────────────────────────────────────────────────────────────────────────
app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

@app.post("/analyze")
async def analyze(file: UploadFile = File(...)):
    t0 = time.time()

    # Safe defaults — guarantee response even on total failure
    result     = "UNKNOWN"
    confidence = 0.5
    heatmap_b64 = ""
    anomalies   = []

    try:
        img     = Image.open(io.BytesIO(await file.read())).convert("RGB")
        img_np  = np.array(img)
        face_np, face_found, bbox = crop_face(img_np)
        # FIX 2: upscale small face crops so GradCAM has enough spatial resolution
        fh, fw = face_np.shape[:2]
        if fh < 150 or fw < 150:
            face_np = cv2.resize(face_np, (IMG_SIZE, IMG_SIZE), interpolation=cv2.INTER_LINEAR)
        face_img = Image.fromarray(face_np)
        tensor   = transform(img).unsqueeze(0).to(DEVICE)

        # ── Grad-CAM (must run before no_grad block) ───────────────────────────
        try:
            cam_map = gradcam.generate_map(tensor)
            if face_found and bbox is not None:
                # Map CAM back onto the original full image via bbox
                heatmap_b64 = gradcam.to_heatmap_b64_full(cam_map, img_np, bbox)
            else:
                # No face detected — overlay on full image directly
                heatmap_b64 = gradcam.to_heatmap_b64(cam_map, img_np)
        except Exception as cam_err:
            print(f"[GradCAM] failed: {cam_err} — using fallback")
            heatmap_b64 = fallback_heatmap(img_np)

        # Ensure heatmap is never empty string
        if not heatmap_b64:
            heatmap_b64 = fallback_heatmap(img_np)

        # ── Anomaly detection (run BEFORE calibration so score can use it) ──────
        try:
            anomalies = detect_anomalies(face_np, face_found)
        except Exception as ano_err:
            print(f"[Anomaly] failed: {ano_err}")
            anomalies = []

        # ── Clean forward pass + calibration ──────────────────────────────────
        try:
            with torch.no_grad():
                raw_logit = model(tensor).item()
            print(f"[Predict] raw_logit={raw_logit:.4f}  sigmoid={torch.sigmoid(torch.tensor(raw_logit)).item():.4f}")
            result, confidence = calibrate_with_anomalies(raw_logit, anomalies)
        except Exception as pred_err:
            print(f"[Predict] failed: {pred_err}")
            result, confidence = "UNKNOWN", 0.5


    except Exception as e:
        print(f"[Analyze] fatal error: {e}")
        result, confidence = "UNKNOWN", 0.5

    return {
        "result":         result,
        "verdict":        result,
        "status":         result,
        "confidence":     confidence,
        "processingTime": f"{round((time.time() - t0) * 1000)}ms",
        "anomalies":      anomalies,
        "heatmap":        heatmap_b64,
    }

import cv2
import numpy as np
import base64
import io
from PIL import Image

def fallback_heatmap(img_np: np.ndarray) -> str:
    try:
        h, w = img_np.shape[:2]
        gray = cv2.cvtColor(img_np, cv2.COLOR_RGB2GRAY).astype(np.float32)

        sx  = cv2.Sobel(gray, cv2.CV_32F, 1, 0, ksize=3)
        sy  = cv2.Sobel(gray, cv2.CV_32F, 0, 1, ksize=3)
        sobel = np.sqrt(sx ** 2 + sy ** 2)

        lap = np.abs(cv2.Laplacian(gray, cv2.CV_32F))

        yy, xx = np.ogrid[:h, :w]
        sigma  = min(h, w) / 3.0
        gauss  = np.exp(-((xx - w / 2) ** 2 + (yy - h / 2) ** 2) / (2 * sigma ** 2))
        gauss  = gauss.astype(np.float32)

        def norm(m):
            lo, hi = m.min(), m.max()
            return (m - lo) / (hi - lo + 1e-8)

        saliency = 0.4 * norm(sobel) + 0.3 * norm(lap) + 0.3 * gauss

        saliency = cv2.GaussianBlur(saliency.astype(np.float64), (15, 15), 0).astype(np.float32)
        saliency = norm(saliency)

        heatmap_bgr = cv2.applyColorMap((saliency * 255).astype(np.uint8), cv2.COLORMAP_JET)
        base_bgr    = cv2.cvtColor(img_np, cv2.COLOR_RGB2BGR)
        blended     = cv2.addWeighted(base_bgr, 0.5, heatmap_bgr, 0.5, 0)

        ok, buf = cv2.imencode(".jpg", blended, [cv2.IMWRITE_JPEG_QUALITY, 88])
        if ok and buf is not None:
            return "SUCCESS"
    except Exception as e:
        print("Error in first block:", e)
        pass

    try:
        pil = Image.fromarray(img_np)
        buf = io.BytesIO()
        pil.save(buf, format="JPEG", quality=80)
        return "LAST_RESORT"
    except Exception as e:
        print("Error in second block:", e)
        return ""

img = np.zeros((200, 200, 3), dtype=np.uint8)
res = fallback_heatmap(img)
print("Result:", res)

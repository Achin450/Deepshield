const express = require("express");
const cors = require("cors");
const multer = require("multer");
const axios = require("axios");
const FormData = require("form-data");
const crypto = require("crypto");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "change_this_secret";

// Middleware: allow 1 free scan by IP, unlimited for logged-in users
async function scanGate(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    try {
      req.user = jwt.verify(authHeader.slice(7), JWT_SECRET);
      return next(); // logged-in → unlimited
    } catch {
      return res.status(401).json({ error: "Invalid token" });
    }
  }

  // Guest user — enforce 1 free scan per IP (persistent via MongoDB)
  try {
    const ip = req.ip;
    const record = await IpScan.findOneAndUpdate(
      { ip },
      { $inc: { count: 1 } },
      { upsert: true, new: true }
    );
    if (record.count > 1)
      return res.status(403).json({ error: "Please login to continue scanning" });
    next();
  } catch {
    res.status(500).json({ error: "Scan gate error" });
  }
}

const app = express();
app.set("trust proxy", 1); // Fix req.ip behind reverse proxy (Render/Vercel/Nginx)

const upload = multer({ storage: multer.memoryStorage() });

// Connect to MongoDB
mongoose.connect("mongodb://localhost:27017/deepshield")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err.message));

// User schema
const User = mongoose.model("User", new mongoose.Schema({
  email:    { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
}));

// IP scan tracking schema
const IpScan = mongoose.model("IpScan", new mongoose.Schema({
  ip:    { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
}));

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.json({ message: "Backend running" }));

app.post("/analyze", scanGate, upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });

  try {
    const form = new FormData();
    form.append("file", req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });

    const { data } = await axios.post("http://localhost:8000/analyze", form, {
      headers: form.getHeaders(),
    });

    res.json({ ...data, timestamp: new Date().toISOString(), id: crypto.randomUUID() });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ error: "AI service failed" });
  }
});

// Signup
app.post("/signup", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: "Email and password required" });
  if (password.length < 6)
    return res.status(400).json({ error: "Password must be at least 6 characters" });

  try {
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ email: email.toLowerCase(), password: hash });
    
    // Auto-login emission: Immediately sign auth ticket for UI bypass
    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
    
    res.status(201).json({ message: "User created", id: user._id, token });
  } catch (err) {
    if (err.code === 11000)
      return res.status(409).json({ error: "Email already registered" });
    res.status(500).json({ error: "Signup failed" });
  }
});

// Login
app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: "Email and password required" });

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ message: "Login successful", id: user._id, token });
  } catch (err) {
    res.status(500).json({ error: "Login failed" });
  }
});

// Reset Password
app.post("/reset-password", async (req, res) => {
  const { email, newPassword } = req.body;
  if (!email || !newPassword)
    return res.status(400).json({ error: "Email and new password required" });
  if (newPassword.length < 6)
    return res.status(400).json({ error: "Password must be at least 6 characters" });

  try {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(404).json({ error: "User not found" });

    const hash = await bcrypt.hash(newPassword, 10);
    user.password = hash;
    await user.save();

    res.json({ message: "Password reset successful" });
  } catch (err) {
    res.status(500).json({ error: "Password reset failed" });
  }
});

app.listen(3001, () => console.log("DeepShield API → http://localhost:3001"));

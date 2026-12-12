const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const verifyAdmin = require("../middleware/auth");

const router = express.Router();

const isVercel = Boolean(process.env.VERCEL);

const uploadDir = path.join(__dirname, "..", "uploads");
// Vercel functions have a read-only filesystem, so only create the upload
// directory when running on a writable host (local development or a VM).
if (!isVercel) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const ALLOWED_EXTENSIONS = new Set([
  ".mp4",
  ".webm",
  ".ogg",
  ".ogv",
  ".mov",
  ".m4v",
  ".mkv",
  ".avi",
]);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeBase = path
      .basename(file.originalname, ext)
      .replace(/[^a-z0-9_-]+/gi, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60);
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${safeBase || "video"}-${unique}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 300 * 1024 * 1024 }, // 300 MB
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const isVideoMime = (file.mimetype || "").startsWith("video/");
    const isAllowedExt = ALLOWED_EXTENSIONS.has(ext);

    if (isVideoMime || isAllowedExt) {
      return cb(null, true);
    }

    return cb(
      new Error(
        "Unsupported file type. Please upload an MP4, WebM, OGG, MOV, MKV or AVI video."
      )
    );
  },
});

// Upload a video file (admin only)
router.post("/video", verifyAdmin, (req, res) => {
  if (isVercel) {
    return res.status(501).json({
      message:
        "File uploads are not supported on Vercel because its filesystem is read-only and request bodies are capped at 4.5 MB. Use a direct video URL or external object storage (for example Vercel Blob, S3, or Cloudinary).",
    });
  }

  upload.single("video")(req, res, (error) => {
    if (error) {
      return res.status(400).json({ message: error.message });
    }

    if (!req.file) {
      return res.status(400).json({ message: "No video file was received." });
    }

    const url = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

    return res.status(201).json({
      message: "Video uploaded successfully",
      url,
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype,
    });
  });
});

module.exports = router;

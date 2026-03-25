const express = require("express");
const cors = require("cors");
const multer = require("multer");
const ffmpeg = require("fluent-ffmpeg");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || "*"
}));
app.use(express.json());

// ─── Ensure folders exist ──────────────────────────────────────────────────────
const uploadsDir = path.join(__dirname, "uploads");
const outputsDir = path.join(__dirname, "outputs");
[uploadsDir, outputsDir].forEach((dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// ─── Multer config ─────────────────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, unique + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = ["video/mp4", "video/quicktime", "video/x-matroska", "video/webm"];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Unsupported file type. Please upload mp4, mov, mkv, or webm."), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500 MB limit
});

// ─── Helper: get ffmpeg options per format ─────────────────────────────────────
function getFfmpegOptions(format) {
  switch (format) {
    case "mp3":
      return { codec: "libmp3lame", ext: "mp3", format: "mp3" };
    case "aac":
      return { codec: "aac", ext: "aac", format: "adts" };
    case "m4a":
      return { codec: "aac", ext: "m4a", format: "ipod" };
    default:
      throw new Error(`Unsupported format: ${format}`);
  }
}

// ─── Helper: cleanup files ─────────────────────────────────────────────────────
function cleanupFile(filePath) {
  setTimeout(() => {
    fs.unlink(filePath, (err) => {
      if (err) console.warn("Cleanup warning:", err.message);
    });
  }, 60_000); // delete after 60 seconds
}

// ─── POST /convert ─────────────────────────────────────────────────────────────
app.post("/convert", upload.single("video"), (req, res) => {
  // Validate file uploaded
  if (!req.file) {
    return res.status(400).json({ error: "No video file uploaded." });
  }

  // Validate format query param
  const format = (req.query.format || "mp3").toLowerCase();
  let options;
  try {
    options = getFfmpegOptions(format);
  } catch (err) {
    cleanupFile(req.file.path);
    return res.status(400).json({ error: err.message });
  }

  const inputPath = req.file.path;
  const outputFilename = `${Date.now()}-output.${options.ext}`;
  const outputPath = path.join(outputsDir, outputFilename);

  console.log(`[CONVERT] ${req.file.originalname} → ${format.toUpperCase()}`);

  // ─── FFmpeg conversion ───────────────────────────────────────────────────────
  ffmpeg(inputPath)
    .noVideo()
    .audioCodec(options.codec)
    .format(options.format)
    .on("start", (cmd) => console.log("[FFmpeg] Command:", cmd))
    .on("progress", (progress) => {
      if (progress.percent) {
        process.stdout.write(`\r[FFmpeg] Progress: ${Math.round(progress.percent)}%`);
      }
    })
    .on("end", () => {
      console.log("\n[FFmpeg] Conversion complete.");

      // Send the file as download
      res.download(outputPath, `converted.${options.ext}`, (err) => {
        if (err) {
          console.error("[Download error]", err.message);
        }
        // Cleanup both files after download
        cleanupFile(inputPath);
        cleanupFile(outputPath);
      });
    })
    .on("error", (err) => {
      console.error("\n[FFmpeg error]", err.message);
      cleanupFile(inputPath);
      if (fs.existsSync(outputPath)) cleanupFile(outputPath);
      res.status(500).json({ error: "Conversion failed: " + err.message });
    })
    .save(outputPath);
});

// ─── Health check ──────────────────────────────────────────────────────────────
app.get("/health", (req, res) => res.json({ status: "ok", message: "Server is running" }));

// ─── Global error handler ──────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ error: "File too large. Max size is 500MB." });
  }
  res.status(500).json({ error: err.message || "Internal server error" });
});

// ─── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🎵 Video-to-Audio Converter Backend`);
  console.log(`   Running on http://localhost:${PORT}`);
  console.log(`   POST /convert?format=mp3|aac|m4a\n`);
});

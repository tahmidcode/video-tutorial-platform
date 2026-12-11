require("dotenv").config({
    path: require("path").resolve(__dirname, "../.env")
});

const express = require("express");
const cors = require("cors");
const path = require("path");

const { connectDB } = require("./config/db");
const { router: authRoutes, seedAdmin } = require("./routes/authRoutes");
const videoRoutes = require("./routes/videoRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const userRoutes = require("./routes/userRoutes");
const uploadRoutes = require("./routes/uploadRoutes");

const app = express();

app.use(express.json());
app.get("/", (req, res) => {
    res.json({ message: "Video Tutorial API is running" });
});
const allowedOrigins = (
  process.env.CORS_ORIGINS ||
  [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://video-tutorial-platform-pkiv.netlify.app",
  ].join(",")
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

// Uploaded video files (served statically)
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"), {
    setHeaders: (res) => {
      res.setHeader("Accept-Ranges", "bytes");
    },
  })
);

app.use("/api/auth", authRoutes);
app.use("/api/videos", videoRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/user", userRoutes);
app.use("/api/upload", uploadRoutes);

const PORT = process.env.PORT || 4000;
async function startServer () {
    try {
        await connectDB();
        await seedAdmin();
        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
}

startServer();

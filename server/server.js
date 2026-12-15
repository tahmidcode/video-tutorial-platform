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
const { router: settingsRoutes } = require("./routes/settingsRoutes");

const app = express();

// Avatars and logos are stored as compressed data URLs, so allow a larger
// JSON payload than Express' 100kb default.
app.use(express.json({ limit: "4mb" }));
app.get("/", (req, res) => {
    res.json({ message: "Video Tutorial API is running" });
});
const vercelOrigins = [
  process.env.VERCEL_URL,
  process.env.VERCEL_BRANCH_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
]
  .filter(Boolean)
  .map((host) => (host.startsWith("http") ? host : `https://${host}`));

const allowedOrigins = [
  ...(
    process.env.CORS_ORIGINS ||
    [
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      "https://video-tutorial-platform-tau.vercel.app",
    ].join(",")
  )
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  ...vercelOrigins,
];

function isAllowedOrigin(origin) {
  if (!origin) return true; // same-origin / curl / server-to-server
  if (allowedOrigins.includes(origin)) return true;
  // Allow Vercel production, preview and branch deployment URLs.
  try {
    const { protocol, hostname } = new URL(origin);
    if (protocol === "https:" && hostname.endsWith(".vercel.app")) return true;
  } catch {
    return false;
  }
  return false;
}

app.use(cors({
  origin(origin, callback) {
    callback(null, isAllowedOrigin(origin));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: false,
}));

// On Vercel this file is deployed as a single serverless function, so the
// database connection is established lazily on the first request rather than
// at module load time.
let readyPromise = null;
function ensureReady() {
  if (!readyPromise) {
    readyPromise = (async () => {
      await connectDB();
      await seedAdmin();
    })().catch((error) => {
      readyPromise = null;
      throw error;
    });
  }
  return readyPromise;
}

app.use(async (req, res, next) => {
  try {
    await ensureReady();
    next();
  } catch (error) {
    next(error);
  }
});

// Uploaded video files (served statically)
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"), {
    setHeaders: (res) => {
      res.setHeader("Accept-Ranges", "bytes");
    },
  })
);

// Locally the routes live under "/api". On Vercel the "/api/(.*)" service
// rewrite forwards requests to the backend with the "/api" prefix stripped,
// so mount the routers at the root as well.
for (const prefix of ["/api", ""]) {
  app.use(`${prefix}/auth`, authRoutes);
  app.use(`${prefix}/videos`, videoRoutes);
  app.use(`${prefix}/categories`, categoryRoutes);
  app.use(`${prefix}/user`, userRoutes);
  app.use(`${prefix}/upload`, uploadRoutes);
  app.use(`${prefix}/settings`, settingsRoutes);
}

const PORT = process.env.PORT || 4000;

// Locally the app listens on a port. On Vercel the exported app is wrapped in
// a serverless function, so `app.listen()` must not run there.
if (!process.env.VERCEL) {
    ensureReady()
        .then(() => {
            app.listen(PORT, () => {
                console.log(`Server running at http://localhost:${PORT}`);
            });
        })
        .catch((error) => {
            console.error("Server startup failed:", error.message);
            process.exit(1);
        });
}

module.exports = app;

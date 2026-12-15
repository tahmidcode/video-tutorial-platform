const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");
const { verifyAuth } = require("../middleware/auth");
const { sendWelcomeEmail } = require("../services/emailService");
const { getBranding } = require("./settingsRoutes");

const router = express.Router();

function isValidAvatar(value) {
  if (value === "" || value == null) return true;
  if (typeof value !== "string" || value.length > 2_000_000) return false;
  return /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(value);
}

function formatUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role || "user",
    avatar: user.avatar || "",
    savedVideos: (user.savedVideos || []).map(String),
    courses: (user.courses || []).map(String),
    accessAll: !!user.accessAll,
  };
}

function formatAdmin(admin) {
  return {
    id: admin._id.toString(),
    name: admin.name || "Administrator",
    email: admin.email,
    role: "admin",
    avatar: admin.avatar || "",
  };
}

/**
 * Ensures a default admin account exists in the database
 */
async function seedAdmin() {
  const db = getDB();
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password || !process.env.JWT_SECRET) {
    throw new Error("Admin credentials or JWT_SECRET missing in .env");
  }

  const existingAdmin = await db.collection("admins").findOne({ email });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(password, 12);
    await db.collection("admins").insertOne({
      email,
      password: hashedPassword,
      role: "admin",
      createdAt: new Date(),
    });
    console.log("Default admin account created");
  }
}

/**
 * POST /api/auth/register
 * Registers a new learner/user and sends a customized welcome email
 */
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email, and password are required.",
      });
    }

    const trimmedName = name.trim();
    const cleanEmail = email.toLowerCase().trim();

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        message: "Please provide a valid email address.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long.",
      });
    }

    const db = getDB();

    // Check if user or admin already exists with this email
    const [existingUser, existingAdmin] = await Promise.all([
      db.collection("users").findOne({ email: cleanEmail }),
      db.collection("admins").findOne({ email: cleanEmail }),
    ]);

    if (existingUser || existingAdmin) {
      return res.status(409).json({
        message: "An account with this email address already exists.",
      });
    }

    // Hash the password securely
    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = {
      name: trimmedName,
      email: cleanEmail,
      password: hashedPassword,
      role: "user",
      avatar: "",
      savedVideos: [],
      courses: [],
      accessAll: false,
      createdAt: new Date(),
    };

    const result = await db.collection("users").insertOne(newUser);
    const userId = result.insertedId.toString();

    // Generate JWT token
    const token = jwt.sign(
      {
        id: userId,
        email: cleanEmail,
        name: trimmedName,
        role: "user",
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Send customized welcome email asynchronously in the background
    const clientUrl = req.headers.origin || "http://localhost:5173";
    const branding = await getBranding(db).catch(() => null);
    const brandName = branding?.appName || "VidLearn";

    sendWelcomeEmail({
      name: trimmedName,
      email: cleanEmail,
      clientUrl,
      brandName,
    }).catch((err) => {
      console.error("Background welcome email error:", err.message);
    });

    res.status(201).json({
      message: `Registration successful! Welcome to ${brandName}.`,
      token,
      user: {
        id: userId,
        name: trimmedName,
        email: cleanEmail,
        role: "user",
        avatar: "",
        savedVideos: [],
        courses: [],
        accessAll: false,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({
      message: "An error occurred during registration. Please try again.",
    });
  }
});

/**
 * POST /api/auth/login
 * Handles both Learner and Admin authentication
 */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and Password are required.",
      });
    }

    const cleanEmail = email.toLowerCase().trim();
    const db = getDB();

    // 1. First check the users collection (Learner login)
    const user = await db.collection("users").findOne({ email: cleanEmail });

    if (user) {
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ message: "Invalid email or password." });
      }

      const token = jwt.sign(
        {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: "user",
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );

      return res.json({
        message: "Login Successful",
        token,
        user: formatUser(user),
      });
    }

    // 2. Check the admins collection (Admin login fallback)
    const admin = await db.collection("admins").findOne({ email: cleanEmail });

    if (admin) {
      const isMatch = await bcrypt.compare(password, admin.password);
      if (!isMatch) {
        return res.status(401).json({ message: "Invalid email or password." });
      }

      const token = jwt.sign(
        {
          id: admin._id.toString(),
          email: admin.email,
          name: admin.name || "Administrator",
          role: admin.role,
        },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
      );

      return res.json({
        message: "Admin Login Successful",
        token,
        admin: {
          email: admin.email,
          role: admin.role,
        },
        user: formatAdmin(admin),
      });
    }

    // Neither user nor admin matched
    return res.status(401).json({ message: "Invalid email or password." });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Login failed. Please try again." });
  }
});

/**
 * GET /api/auth/me
 * Returns currently authenticated user or admin details
 */
router.get("/me", verifyAuth, async (req, res) => {
  try {
    const db = getDB();

    if (req.user.role === "admin") {
      const admin = await db.collection("admins").findOne(
        { _id: new ObjectId(req.user.id) },
        { projection: { password: 0 } }
      );

      if (!admin) {
        return res.status(404).json({ message: "Admin account not found." });
      }

      return res.json({ user: formatAdmin(admin) });
    }

    const user = await db.collection("users").findOne(
      { _id: new ObjectId(req.user.id) },
      { projection: { password: 0 } }
    );

    if (!user) {
      return res.status(404).json({ message: "User account not found." });
    }

    res.json({ user: formatUser(user) });
  } catch (error) {
    console.error("Auth/me error:", error);
    res.status(500).json({ message: "Could not fetch user profile." });
  }
});

/**
 * PATCH /api/auth/profile
 * Updates the signed-in learner's or admin's display name and profile picture
 */
router.patch("/profile", verifyAuth, async (req, res) => {
  try {
    const { name, avatar } = req.body;
    const updateFields = { updatedAt: new Date() };

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({ message: "Display name is required." });
      }
      if (name.trim().length > 60) {
        return res
          .status(400)
          .json({ message: "Display name must be 60 characters or fewer." });
      }
      updateFields.name = name.trim();
    }

    if (avatar !== undefined) {
      if (!isValidAvatar(avatar)) {
        return res.status(400).json({
          message:
            "Profile picture must be an uploaded image (PNG, JPEG, WebP or GIF) under 2 MB.",
        });
      }
      updateFields.avatar = avatar || "";
    }

    if (Object.keys(updateFields).length === 1) {
      return res
        .status(400)
        .json({ message: "Nothing to update. Send a name or avatar." });
    }

    const isAdmin = req.user.role === "admin";
    const collection = isAdmin ? "admins" : "users";
    const db = getDB();

    const result = await db.collection(collection).findOneAndUpdate(
      { _id: new ObjectId(req.user.id) },
      { $set: updateFields },
      { returnDocument: "after", projection: { password: 0 } }
    );

    if (!result) {
      return res.status(404).json({ message: "Account not found." });
    }

    res.json({
      message: "Profile updated successfully.",
      user: isAdmin ? formatAdmin(result) : formatUser(result),
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ message: "Could not update profile." });
  }
});

module.exports = { router, seedAdmin };

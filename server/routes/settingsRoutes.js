const express = require("express");
const { getDB } = require("../config/db");
const { verifyAdmin } = require("../middleware/auth");

const router = express.Router();

const BRAND_ID = "branding";

const envBrand = {
  appName: (process.env.BRAND_NAME || "VidLearn").trim(),
  tagline: (process.env.BRAND_TAGLINE || "Learn. Build. Grow.").trim(),
  logo: (process.env.BRAND_LOGO || "").trim(),
  accentColor: (process.env.BRAND_ACCENT || "").trim(),
};

function isValidImageValue(value) {
  if (value === "" || value == null) return true;
  if (typeof value !== "string") return false;
  if (value.length > 2_000_000) return false;
  return (
    /^data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,/i.test(value) ||
    /^https?:\/\//i.test(value)
  );
}

async function getBranding(db) {
  const stored = await db.collection("settings").findOne({ _id: BRAND_ID });
  return {
    appName: stored?.appName || envBrand.appName,
    tagline: stored?.tagline || envBrand.tagline,
    logo: stored?.logo || envBrand.logo,
    accentColor: stored?.accentColor || envBrand.accentColor,
  };
}

// GET /api/settings/branding — public branding used by the whole UI
router.get("/branding", async (req, res) => {
  try {
    res.json(await getBranding(getDB()));
  } catch (error) {
    console.error("Fetch branding error:", error);
    res.status(500).json({ message: "Could not fetch branding settings." });
  }
});

// PUT /api/settings/branding — white-label configuration (admin only)
router.put("/branding", verifyAdmin, async (req, res) => {
  try {
    const { appName, tagline, logo, accentColor } = req.body;

    if (typeof appName !== "string" || !appName.trim()) {
      return res.status(400).json({ message: "Application name is required." });
    }
    if (appName.trim().length > 60) {
      return res
        .status(400)
        .json({ message: "Application name must be 60 characters or fewer." });
    }
    if (typeof tagline === "string" && tagline.trim().length > 140) {
      return res
        .status(400)
        .json({ message: "Tagline must be 140 characters or fewer." });
    }
    if (!isValidImageValue(logo)) {
      return res.status(400).json({
        message:
          "Logo must be an uploaded image or an http(s) image URL (max 2 MB).",
      });
    }
    if (
      accentColor &&
      !/^#[0-9a-fA-F]{6}$/.test(String(accentColor).trim())
    ) {
      return res
        .status(400)
        .json({ message: "Accent colour must be a hex value such as #b4532a." });
    }

    const db = getDB();
    await db.collection("settings").updateOne(
      { _id: BRAND_ID },
      {
        $set: {
          appName: appName.trim(),
          tagline: (tagline || "").trim(),
          logo: logo || "",
          accentColor: (accentColor || "").trim(),
          updatedAt: new Date(),
        },
      },
      { upsert: true }
    );

    res.json({
      message: "Branding updated successfully.",
      branding: await getBranding(db),
    });
  } catch (error) {
    console.error("Update branding error:", error);
    res.status(500).json({ message: "Could not update branding." });
  }
});

module.exports = { router, getBranding };

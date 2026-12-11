const express = require("express");
const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");
const { verifyAuth, verifyAdmin } = require("../middleware/auth");
const { getUserAccess, canAccessVideo } = require("../utils/access");

const router = express.Router();

/**
 * GET /api/user/admin/users
 * Paginated + searchable list of learners with their course access
 */
router.get("/admin/users", verifyAdmin, async (req, res) => {
  try {
    const db = getDB();
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
    const search = (req.query.search || "").trim();

    const filter = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const collection = db.collection("users");
    const [users, total, categories] = await Promise.all([
      collection
        .find(filter, { projection: { password: 0 } })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .toArray(),
      collection.countDocuments(filter),
      db.collection("categories").find().sort({ name: 1 }).toArray(),
    ]);

    const categoryMap = {};
    categories.forEach((category) => {
      categoryMap[String(category._id)] = category.name;
    });

    const formatted = users.map((user) => {
      const courses = (user.courses || []).map(String);
      return {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role || "user",
        accessAll: !!user.accessAll,
        courses,
        courseNames: courses.map((id) => categoryMap[id]).filter(Boolean),
        savedCount: (user.savedVideos || []).length,
        createdAt: user.createdAt,
      };
    });

    res.json({
      users: formatted,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    });
  } catch (error) {
    console.error("Admin users list error:", error);
    res.status(500).json({ message: "Could not fetch users." });
  }
});

/**
 * PUT /api/user/admin/users/:id
 * Update a learner's name, enrolled courses and full-library access
 */
router.put("/admin/users/:id", verifyAdmin, async (req, res) => {
  try {
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid user ID." });
    }

    const db = getDB();
    const updateFields = { updatedAt: new Date() };

    if (typeof req.body.name === "string" && req.body.name.trim()) {
      updateFields.name = req.body.name.trim();
    }

    if (Array.isArray(req.body.courses)) {
      updateFields.courses = req.body.courses
        .filter((id) => ObjectId.isValid(id))
        .map((id) => String(id));
    }

    if (typeof req.body.accessAll === "boolean") {
      updateFields.accessAll = req.body.accessAll;
    }

    const result = await db.collection("users").updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: updateFields }
    );

    if (!result.matchedCount) {
      return res.status(404).json({ message: "User not found." });
    }

    res.json({ message: "Learner access updated successfully." });
  } catch (error) {
    console.error("Admin user update error:", error);
    res.status(500).json({ message: "Could not update learner." });
  }
});

/**
 * GET /api/user/saved-videos
 * Retrieves the full video records for videos saved by the current user
 */
router.get("/saved-videos", verifyAuth, async (req, res) => {
  try {
    const db = getDB();
    const user = await db.collection("users").findOne({
      _id: new ObjectId(req.user.id),
    });

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const savedIds = (user.savedVideos || []).map((id) => {
      try {
        return new ObjectId(id);
      } catch {
        return null;
      }
    }).filter(Boolean);

    if (savedIds.length === 0) {
      return res.json({ videos: [] });
    }

    const [videos, categories] = await Promise.all([
      db.collection("videos").find({ _id: { $in: savedIds } }).toArray(),
      db.collection("categories").find().toArray(),
    ]);

    const categoryMap = {};
    categories.forEach((cat) => {
      categoryMap[String(cat._id)] = cat.name;
    });

    // Hide saved videos the learner no longer has access to
    const access = await getUserAccess(db, req.user);
    const videosWithCategory = videos
      .filter((video) => canAccessVideo(video, access))
      .map((v) => ({
        ...v,
        categoryName: categoryMap[String(v.categoryId)] || "Tutorial",
      }));

    res.json({ videos: videosWithCategory });
  } catch (error) {
    console.error("Fetch saved videos error:", error);
    res.status(500).json({ message: "Could not fetch saved videos." });
  }
});

/**
 * POST /api/user/saved-videos/:videoId
 * Toggles a video in the user's saved/bookmarked list
 */
router.post("/saved-videos/:videoId", verifyAuth, async (req, res) => {
  try {
    const { videoId } = req.params;
    const db = getDB();

    const user = await db.collection("users").findOne({
      _id: new ObjectId(req.user.id),
    });

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const savedVideos = user.savedVideos || [];
    const isAlreadySaved = savedVideos.includes(videoId);

    let updatedList;
    if (isAlreadySaved) {
      updatedList = savedVideos.filter((id) => id !== videoId);
    } else {
      updatedList = [...savedVideos, videoId];
    }

    await db.collection("users").updateOne(
      { _id: new ObjectId(req.user.id) },
      { $set: { savedVideos: updatedList } }
    );

    res.json({
      saved: !isAlreadySaved,
      savedVideos: updatedList,
      message: isAlreadySaved ? "Removed from saved videos." : "Saved to your library!",
    });
  } catch (error) {
    console.error("Toggle saved video error:", error);
    res.status(500).json({ message: "Could not update saved status." });
  }
});

module.exports = router;

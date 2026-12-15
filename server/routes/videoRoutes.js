const express = require("express");
const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");
const verifyAdmin = require("../middleware/auth");
const {
    getUserAccess,
    canAccessVideo,
    buildVideoVisibilityFilter,
} = require("../utils/access");

const { optionalAuth } = verifyAdmin;
const router = express.Router();

const SOURCE_TYPES = ["youtube", "vimeo", "url", "upload"];

// Get all videos visible to the current visitor / learner
router.get("/", optionalAuth, async (req, res) => {
    try {
        const db = getDB();
        const access = await getUserAccess(db, req.user);
        const videos = await db
            .collection("videos")
            .find(buildVideoVisibilityFilter(access))
            .sort({ createdAt: -1 })
            .toArray();
        res.json(videos);
    } catch (error) {
        console.error("Fetch videos error:", error);
        res.status(500).json({ message: "Could not fetch videos" });
    }
});

// ── Admin: paginated, searchable, filterable, sortable video list ───
router.get("/admin/list", verifyAdmin, async (req, res) => {
    try {
        const db = getDB();

        // --- query params ---
        const page     = Math.max(1, parseInt(req.query.page) || 1);
        const limit    = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
        const search   = (req.query.search || "").trim();
        const category = (req.query.category || "").trim();
        const status   = (req.query.status || "").trim();
        const sort     = (req.query.sort || "newest").trim();

        // --- build filter ---
        const filter = {};

        if (search) {
            filter.title = { $regex: search, $options: "i" };
        }
        if (category) {
            filter.categoryId = category;
        }
        if (status) {
            filter.status = status;
        }

        // --- sort map ---
        const sortMap = {
            newest:   { createdAt: -1 },
            oldest:   { createdAt: 1 },
            "title-az":  { title: 1 },
            "title-za":  { title: -1 },
        };
        const sortOrder = sortMap[sort] || sortMap.newest;

        // --- execute ---
        const skip = (page - 1) * limit;
        const collection = db.collection("videos");

        const [videos, total] = await Promise.all([
            collection.find(filter).sort(sortOrder).skip(skip).limit(limit).toArray(),
            collection.countDocuments(filter),
        ]);

        res.json({
            videos,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit) || 1,
        });
    } catch (error) {
        console.error("Admin list error:", error);
        res.status(500).json({ message: "Could not fetch videos" });
    }
});

// ── Admin: dashboard statistics ─────────────────────────────────────
router.get("/admin/stats", verifyAdmin, async (req, res) => {
    try {
        const db = getDB();
        const videoCol = db.collection("videos");
        const catCol   = db.collection("categories");

        const [totalVideos, publishedVideos, draftVideos, featuredVideos, totalCategories] =
            await Promise.all([
                videoCol.countDocuments(),
                videoCol.countDocuments({ status: "published" }),
                videoCol.countDocuments({ $or: [{ status: "draft" }, { status: { $exists: false } }] }),
                videoCol.countDocuments({ isFeatured: true }),
                catCol.countDocuments(),
            ]);

        res.json({
            totalVideos,
            publishedVideos,
            draftVideos,
            featuredVideos,
            totalCategories,
        });
    } catch (error) {
        console.error("Stats error:", error);
        res.status(500).json({ message: "Could not fetch statistics" });
    }
});

// Public overview statistics (visible tutorials, categories and total views)
router.get("/stats", optionalAuth, async (req, res) => {
    try {
        const db = getDB();
        const access = await getUserAccess(db, req.user);
        const filter = buildVideoVisibilityFilter(access);

        const [videoStats, totalCategories] = await Promise.all([
            db
                .collection("videos")
                .aggregate([
                    { $match: filter },
                    {
                        $group: {
                            _id: null,
                            totalVideos: { $sum: 1 },
                            totalViews: { $sum: { $ifNull: ["$views", 0] } },
                        },
                    },
                ])
                .toArray(),
            db.collection("categories").countDocuments(),
        ]);

        const overview = videoStats[0] || { totalVideos: 0, totalViews: 0 };

        res.json({
            totalVideos: overview.totalVideos,
            totalCategories,
            totalViews: overview.totalViews,
        });
    } catch (error) {
        console.error("Public stats error:", error);
        res.status(500).json({ message: "Could not fetch statistics" });
    }
});

// Get single video by ID
router.get("/:id", optionalAuth, async (req, res) => {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid video ID" });
        }
        const db = getDB();
        const video = await db.collection("videos").findOne({
            _id: new ObjectId(req.params.id),
        });
        if(!video) {
            return res.status(404).json({ message: "Video not found" });
        }

        const access = await getUserAccess(db, req.user);
        if (!canAccessVideo(video, access)) {
            return res.status(403).json({
                message: "This tutorial is only available to learners enrolled in this course.",
            });
        }

        res.json(video);
    } catch (error) {
        res.status(500).json({ message: "Could not fetch video" });
    }
});

// Add video (admin only)
router.post("/", verifyAdmin, async (req, res) => {
    try {
        const { title, description, videoUrl, categoryId } = req.body;
        if (!title || !description || !videoUrl || !categoryId) {
            return res.status(400).json({
                message: "All video fields are required"
            });
        }

        const sourceType = SOURCE_TYPES.includes(req.body.sourceType)
            ? req.body.sourceType
            : "youtube";
        const accessType = req.body.accessType === "course" ? "course" : "public";

        const db = getDB();

        const result = await db.collection("videos").insertOne({
            title,
            description,
            videoUrl,
            categoryId,
            sourceType,
            accessType,
            thumbnail: req.body.thumbnail || "",
            status: req.body.status || "published",
            isFeatured: req.body.isFeatured || false,
            views: 0,
            likes: 0,
            createdAt: new Date(),
        });
        res.status(201).json({
            message: "Video added successfully",
            videoId: result.insertedId,
        });
    } catch (error) {
        console.error("Add video error:", error);
        res.status(500).json({ message: "Could not add video" });
    }
});

// Edit video (admin only)
router.put("/:id", verifyAdmin, async (req, res) => {
    try {
        if(!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid video ID" });
        }

        const { title, description, videoUrl, categoryId } = req.body;
        if(!title || !description || !videoUrl || !categoryId) {
            return res.status(400).json({
                message: "All video fields are required"
            });
        }

        // Build the $set object — only include fields that were sent
        const updateFields = {
            title,
            description,
            videoUrl,
            categoryId,
            updatedAt: new Date(),
        };

        // Optional fields — only set if explicitly provided
        if (req.body.sourceType !== undefined) {
            updateFields.sourceType = SOURCE_TYPES.includes(req.body.sourceType)
                ? req.body.sourceType
                : "youtube";
        }
        if (req.body.accessType !== undefined) {
            updateFields.accessType =
                req.body.accessType === "course" ? "course" : "public";
        }
        if (req.body.thumbnail !== undefined) {
            updateFields.thumbnail = req.body.thumbnail || "";
        }
        if (req.body.status !== undefined) {
            updateFields.status = req.body.status;
        }
        if (req.body.isFeatured !== undefined) {
            updateFields.isFeatured = req.body.isFeatured;
        }

        const db = getDB();
        const result = await db.collection("videos").updateOne(
            { _id: new ObjectId(req.params.id) },
            { $set: updateFields }
        );

        if(!result.matchedCount) {
            return res.status(404).json({ message: "Video not found" });
        }
        res.json({ message: "Video updated successfully" });
    } catch (error) {
        console.error("Update error:", error);
        res.status(500).json({ message: "Could not update video" });
    }
});

// Toggle featured status (admin only)
router.patch("/:id/featured", verifyAdmin, async (req, res) => {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid video ID" });
        }
        const db = getDB();
        const video = await db.collection("videos").findOne({
            _id: new ObjectId(req.params.id),
        });
        if (!video) {
            return res.status(404).json({ message: "Video not found" });
        }

        const newFeatured = !video.isFeatured;
        await db.collection("videos").updateOne(
            { _id: new ObjectId(req.params.id) },
            { $set: { isFeatured: newFeatured, updatedAt: new Date() } }
        );
        res.json({ message: `Video ${newFeatured ? "featured" : "unfeatured"} successfully`, isFeatured: newFeatured });
    } catch (error) {
        res.status(500).json({ message: "Could not toggle featured status" });
    }
});

// Toggle publish status (admin only)
router.patch("/:id/status", verifyAdmin, async (req, res) => {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid video ID" });
        }
        const { status } = req.body;
        if (!["published", "draft", "unpublished"].includes(status)) {
            return res.status(400).json({ message: "Invalid status value" });
        }
        const db = getDB();
        const result = await db.collection("videos").updateOne(
            { _id: new ObjectId(req.params.id) },
            { $set: { status, updatedAt: new Date() } }
        );
        if (!result.matchedCount) {
            return res.status(404).json({ message: "Video not found" });
        }
        res.json({ message: `Video status updated to ${status}` });
    } catch (error) {
        res.status(500).json({ message: "Could not update status" });
    }
});

// Delete video (admin only)
router.delete("/:id", verifyAdmin, async(req, res) => {
    try{
        if(!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({ message: "Invalid video ID" });
        }
        const db = getDB();
        const result = await db.collection("videos").deleteOne({
            _id: new ObjectId(req.params.id),
        });
        if(!result.deletedCount){
            return res.status(404).json({ message: "Video not found " });
        }
        res.json({ message: "Video deleted successfully" });
    } catch (error){
        res.status(500).json({ message: "Could not delete video" });
    }
});

module.exports = router;

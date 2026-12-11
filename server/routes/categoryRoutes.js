const express = require("express")
const { getDB } = require("../config/db");
const router = express.Router();
router.get("/", async(requestAnimationFrame, res)=>{
    try{
        const db = getDB();
        const categories = await db
            .collection("categories")
            .find()
            .sort({ name: 1 })
            .toArray();
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: "Could not fetch categories" });
    }
});
module.exports = router;

require("dotenv").config();

const { connectDB, getDB } = require("./config/db");
const { ObjectId } = require("mongodb");

async function seedDatabase() {
  try {
    await connectDB();

    const db = getDB();
    const categoryCollection = db.collection("categories");
    const videoCollection = db.collection("videos");

    const categoryNames = [
      "Technology",
      "Programming",
      "Design",
      "Education",
    ];

    const categoryIds = {};

    for (const name of categoryNames) {
      let category = await categoryCollection.findOne({ name });

      if (!category) {
        const result = await categoryCollection.insertOne({
          name,
          createdAt: new Date(),
        });

        category = {
          _id: result.insertedId,
          name,
        };
      }

      categoryIds[name] = category._id;
    }

    const sampleVideos = [
      {
        title: "Introduction to Web Development",
        description:
          "Learn the fundamentals of web development and understand how websites work.",
        videoUrl: "https://www.youtube.com/watch?v=ysz5S6PUM-U",
        categoryId: categoryIds.Technology,
      },
      {
        title: "Getting Started with JavaScript",
        description:
          "Explore JavaScript basics, variables, functions, and programming concepts.",
        videoUrl: "https://www.youtube.com/watch?v=ysz5S6PUM-U",
        categoryId: categoryIds.Programming,
      },
      {
        title: "UI Design Fundamentals",
        description:
          "Understand the basics of user interface design and visual hierarchy.",
        videoUrl: "https://www.youtube.com/watch?v=ysz5S6PUM-U",
        categoryId: categoryIds.Design,
      },
      {
        title: "Learn React Fundamentals",
        description:
          "An introduction to React components, props, state, and hooks.",
        videoUrl: "https://www.youtube.com/watch?v=ysz5S6PUM-U",
        categoryId: categoryIds.Programming,
      },
    ];

    for (const video of sampleVideos) {
      const existing = await videoCollection.findOne({
        title: video.title,
      });

      if (!existing) {
        await videoCollection.insertOne({
          ...video,
          sourceType: "youtube",
          accessType: "public",
          status: "published",
          views: 0,
          likes: 0,
          createdAt: new Date(),
        });
      }
    }

    console.log("Sample categories and videos inserted successfully");
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  } finally {
    // Close the MongoDB connection
    process.exit();
  }
}

seedDatabase();

const { ObjectId } = require("mongodb");

/**
 * Course ids may be stored as strings (created through the UI) or ObjectIds
 * (created by the seed script), so always compare both representations.
 */
function courseIdVariants(ids = []) {
  const variants = [];

  ids.forEach((id) => {
    if (!id) return;
    const value = String(id);
    variants.push(value);
    if (ObjectId.isValid(value)) {
      variants.push(new ObjectId(value));
    }
  });

  return variants;
}

/**
 * Load a learner's course access settings.
 */
async function getUserAccess(db, user) {
  const defaults = { courses: [], accessAll: false, isAdmin: false };

  if (!user) return defaults;
  if (user.role === "admin") return { ...defaults, isAdmin: true };
  if (!ObjectId.isValid(user.id)) return defaults;

  const learner = await db.collection("users").findOne(
    { _id: new ObjectId(user.id) },
    { projection: { courses: 1, accessAll: 1 } }
  );

  if (!learner) return defaults;

  return {
    courses: (learner.courses || []).map(String),
    accessAll: !!learner.accessAll,
    isAdmin: false,
  };
}

/**
 * Return true when a learner is allowed to watch a video.
 * Videos are public unless accessType === "course".
 */
function canAccessVideo(video, access) {
  if (!video) return false;
  if (access?.isAdmin || access?.accessAll) return true;
  if (video.accessType !== "course") return true;

  return (access?.courses || []).some(
    (courseId) => String(courseId) === String(video.categoryId)
  );
}

/**
 * MongoDB filter limiting a video query to what the current learner may see.
 */
function buildVideoVisibilityFilter(access) {
  const publishedFilter = {
    $or: [{ status: "published" }, { status: { $exists: false } }],
  };

  if (access?.isAdmin || access?.accessAll) return publishedFilter;

  const enrolledIds = courseIdVariants(access?.courses || []);

  return {
    $and: [
      publishedFilter,
      {
        $or: [
          { accessType: { $ne: "course" } },
          { categoryId: { $in: enrolledIds } },
        ],
      },
    ],
  };
}

module.exports = {
  getUserAccess,
  canAccessVideo,
  buildVideoVisibilityFilter,
};

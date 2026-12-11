import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getThumbnail } from "../utils/video";

function VideoCard({ video, onPlay }) {
  const navigate = useNavigate();
  const { isAuthenticated, isSaved, toggleSave } = useAuth();
  const saved = isSaved(video._id);

  const thumbnail = getThumbnail(video);

  const handleBookmark = async (e) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    try {
      await toggleSave(video._id);
    } catch (err) {
      console.error("Bookmark toggle failed:", err);
    }
  };

  return (
    <article className="group nm-raised overflow-hidden rounded-2xl transition hover:-translate-y-1 relative">
      {/* Video thumbnail and Play button */}
      <button
        type="button"
        onClick={() => onPlay(video)}
        className="relative block aspect-video w-full overflow-hidden"
        style={{ backgroundColor: "var(--nm-bg-alt)" }}
      >
        <img
          src={thumbnail}
          alt={video.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          onError={(event) => {
            event.currentTarget.src =
              "https://placehold.co/640x360/201b32/ffffff?text=Video+Tutorial";
          }}
        />

        <span className="absolute inset-0 flex items-center justify-center bg-black/20 transition group-hover:bg-black/40">
          <span
            className="flex h-14 w-14 items-center justify-center rounded-full text-xl text-white shadow-lg transition group-hover:scale-110"
            style={{ backgroundColor: "var(--nm-accent)" }}
          >
            <i className="bi bi-play-fill" />
          </span>
        </span>
      </button>

      {/* Floating Save/Bookmark button in corner of thumbnail */}
      <button
        type="button"
        onClick={handleBookmark}
        title={saved ? "Remove from Saved" : "Save for Later"}
        className={`nm-icon-btn absolute top-3 right-3 h-9 w-9 rounded-xl z-10 transition ${
          saved
            ? "nm-btn-accent text-white"
            : "bg-black/40 text-white/80 hover:text-white"
        }`}
      >
        <i className={saved ? "bi bi-bookmark-fill" : "bi bi-bookmark"} />
      </button>

      <div className="p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="nm-bg-accent-soft nm-text-accent rounded-lg px-3 py-1 text-xs font-medium">
            {video.categoryName || "Tutorial"}
          </span>

          {video.accessType === "course" ? (
            <span
              className="nm-text-amber text-xs font-medium"
              title="Available to enrolled learners"
            >
              <i className="bi bi-lock-fill mr-1" />
              Enrolled
            </span>
          ) : (
            <span className="nm-text-muted text-xs">
              <i className="bi bi-eye mr-1" />
              {video.views || 0} views
            </span>
          )}
        </div>

        <h3 className="nm-text line-clamp-1 text-base font-semibold">
          {video.title}
        </h3>

        <p className="nm-text-secondary mt-2 line-clamp-2 text-sm leading-6">
          {video.description}
        </p>

        <div className="mt-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => onPlay(video)}
            className="nm-text-accent flex items-center gap-2 text-sm font-semibold transition hover:opacity-80"
          >
            Watch tutorial
            <i className="bi bi-arrow-right" />
          </button>
        </div>
      </div>
    </article>
  );
}

export default VideoCard;

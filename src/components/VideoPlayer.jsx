import { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { getEmbedUrl, isDirectVideo, getSourceLabel } from "../utils/video";

function VideoPlayer({ video, onClose }) {
  const { isAuthenticated, isSaved, toggleSave } = useAuth();
  const embedUrl = getEmbedUrl(video || {});
  const directVideo = isDirectVideo(video || {});
  const saved = video ? isSaved(video._id) : false;

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Prevent the page behind the modal from scrolling while a video is open.
  useEffect(() => {
    if (!video) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [video]);

  if (!video) return null;

  const handleBookmark = async () => {
    if (!isAuthenticated) return;
    try {
      await toggleSave(video._id);
    } catch (err) {
      console.error("Bookmark toggle failed:", err);
    }
  };

  return (
    <div
      className="nm-backdrop fixed inset-0 z-50 overflow-y-auto overscroll-contain"
      onClick={onClose}
    >
      <div className="flex min-h-full items-start justify-center p-3 sm:items-center sm:p-4">
        <div
          className="nm-raised-lg max-h-[calc(100dvh_-_1.5rem)] w-full max-w-4xl overflow-y-auto rounded-2xl"
          onClick={(event) => event.stopPropagation()}
        >
        {/* Header */}
        <div className="nm-divider flex items-center justify-between gap-3 border-b p-4">
          <div className="flex min-w-0 items-center gap-2 overflow-hidden">
            <span className="nm-bg-accent-soft nm-text-accent shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold">
              {video.categoryName || "Tutorial"}
            </span>
            <h2 className="nm-text truncate font-semibold">{video.title}</h2>
            <span className="nm-text-muted hidden shrink-0 text-xs sm:inline">
              {getSourceLabel(video)}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isAuthenticated && (
              <button
                type="button"
                onClick={handleBookmark}
                title={saved ? "Remove from Saved" : "Save for Later"}
                className={`nm-icon-btn h-9 px-3 gap-1.5 text-xs font-semibold ${
                  saved ? "nm-btn-accent text-white" : ""
                }`}
              >
                <i className={saved ? "bi bi-bookmark-fill" : "bi bi-bookmark"} />
                <span className="hidden sm:inline">{saved ? "Saved" : "Save"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close video"
              className="nm-icon-btn h-9 w-9 shrink-0"
            >
              <i className="bi bi-x-lg" />
            </button>
          </div>
        </div>

        {/* Video */}
        <div className="relative aspect-video w-full overflow-hidden bg-black">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={video.title}
              className="absolute inset-0 h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : directVideo ? (
            <video
              key={video.videoUrl}
              src={video.videoUrl}
              title={video.title}
              className="absolute inset-0 h-full w-full object-contain"
              controls
              autoPlay
              playsInline
              poster={video.thumbnail || undefined}
            >
              Your browser does not support the video tag.
            </video>
          ) : (
            <div className="nm-text-secondary absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
              <i className="bi bi-exclamation-circle text-3xl" />
              <p>This video source is not supported or the link is invalid.</p>
            </div>
          )}
        </div>

        {/* Description */}
        <div className="p-4 sm:p-5">
          <p className="nm-text-secondary text-sm leading-7">
            {video.description}
          </p>
        </div>
        </div>
      </div>
    </div>
  );
}

export default VideoPlayer;

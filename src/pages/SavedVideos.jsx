import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getSavedVideos } from "../services/api";
import { useAuth } from "../context/AuthContext";
import VideoCard from "../components/VideoCard";
import VideoPlayer from "../components/VideoPlayer";

function SavedVideos() {
  const { isAuthenticated } = useAuth();
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedVideo, setSelectedVideo] = useState(null);

  useEffect(() => {
    async function fetchSaved() {
      if (!isAuthenticated) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const res = await getSavedVideos();
        setVideos(res.data.videos || []);
        setError("");
      } catch (err) {
        setError(
          err.response?.data?.message || "Could not load saved tutorials."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchSaved();
  }, [isAuthenticated]);

  return (
    <div className="space-y-7 p-6">
      <section>
        <p className="nm-text-accent text-sm font-medium">YOUR PERSONAL COLLECTION</p>
        <h2 className="nm-text mt-2 text-3xl font-bold">Saved Tutorials</h2>
        <p className="nm-text-secondary mt-2 text-sm">
          Pick up right where you left off with your bookmarked tutorials.
        </p>
      </section>

      {!isAuthenticated ? (
        <div className="nm-raised rounded-2xl p-10 text-center max-w-lg mx-auto">
          <div className="nm-bg-accent-soft nm-text-accent mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl text-2xl">
            <i className="bi bi-bookmark-lock-fill" />
          </div>
          <h3 className="nm-text text-xl font-bold">Sign In to Save Tutorials</h3>
          <p className="nm-text-muted mt-2 text-sm">
            Create an account or log in to keep track of tutorials you want to watch later.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/login" className="nm-btn-accent px-6 py-2.5 text-sm">
              Sign In
            </Link>
            <Link to="/register" className="nm-btn px-6 py-2.5 text-sm">
              Register
            </Link>
          </div>
        </div>
      ) : loading ? (
        <div className="nm-text-secondary py-20 text-center">
          <i className="bi bi-arrow-repeat animate-spin text-3xl" />
          <p className="mt-3">Loading your saved tutorials...</p>
        </div>
      ) : error ? (
        <div className="nm-notify-error rounded-2xl p-6 text-center">
          {error}
        </div>
      ) : videos.length === 0 ? (
        <div className="nm-raised rounded-2xl py-16 text-center max-w-xl mx-auto px-6">
          <div className="nm-bg-accent-soft nm-text-accent mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl text-3xl">
            <i className="bi bi-bookmark-plus" />
          </div>
          <h3 className="nm-text text-xl font-bold">No Saved Tutorials Yet</h3>
          <p className="nm-text-muted mt-2 text-sm max-w-md mx-auto">
            Browse our video library and click the bookmark icon on any tutorial to save it here for easy access.
          </p>
          <Link
            to="/library"
            className="nm-btn-accent mt-6 inline-flex items-center gap-2 px-6 py-3 text-sm"
          >
            <i className="bi bi-collection-play-fill" />
            Explore Tutorials
          </Link>
        </div>
      ) : (
        <div>
          <div className="mb-4 text-sm nm-text-secondary">
            Showing {videos.length} saved tutorial{videos.length !== 1 ? "s" : ""}
          </div>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {videos.map((video) => (
              <VideoCard
                key={video._id}
                video={video}
                onPlay={setSelectedVideo}
              />
            ))}
          </div>
        </div>
      )}

      <VideoPlayer
        video={selectedVideo}
        onClose={() => setSelectedVideo(null)}
      />
    </div>
  );
}

export default SavedVideos;

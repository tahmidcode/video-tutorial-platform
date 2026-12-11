import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { getVideos, getCategories } from "../services/api";
import VideoCard from "../components/VideoCard";
import VideoPlayer from "../components/VideoPlayer";

function Library() {
  const [searchParams] = useSearchParams();
  const [videos, setVideos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Sync search state when URL param changes
  useEffect(() => {
    const query = searchParams.get("search");
    if (query !== null) {
      setSearch(query);
    }
  }, [searchParams]);

  useEffect(() => {
    async function loadLibrary() {
      try {
        setLoading(true);
        const [videoResponse, categoryResponse] = await Promise.all([
          getVideos(),
          getCategories(),
        ]);
        const categoryList = categoryResponse.data;
        const videoList = videoResponse.data
          // Public visibility rule: only show published videos to learners
          .filter((video) => !video.status || video.status === "published")
          .map((video) => {
            const category = categoryList.find(
              (item) => String(item._id) === String(video.categoryId)
            );
            return {
              ...video,
              categoryName: category?.name || "Uncategorized",
            };
          });

        setVideos(videoList);
        setCategories(categoryList);
        setError("");
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load tutorials. Please check your backend."
        );
      } finally {
        setLoading(false);
      }
    }
    loadLibrary();
  }, []);

  const filteredVideos = useMemo(() => {
    return videos.filter((video) => {
      const matchesSearch =
        video.title.toLowerCase().includes(search.toLowerCase()) ||
        video.description.toLowerCase().includes(search.toLowerCase());
      const matchesCategory =
        selectedCategory === "all" ||
        String(video.categoryId) === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [videos, search, selectedCategory]);

  return (
    <div className="space-y-7 p-6">
      <section>
        <p className="nm-text-accent text-sm font-medium">
          EXPLORE AND LEARN
        </p>
        <h2 className="nm-text mt-2 text-3xl font-bold">Video Library</h2>
        <p className="nm-text-secondary mt-2 text-sm">
          Discover tutorials and learn something new.
        </p>
      </section>

      {/* Search */}
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="nm-inset flex flex-1 items-center gap-3 px-4 py-3">
          <i className="bi bi-search nm-text-muted" />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tutorials..."
            className="nm-text w-full bg-transparent text-sm outline-none"
            style={{ color: "var(--nm-text)" }}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="nm-text-muted hover:nm-text text-sm"
              title="Clear search"
            >
              <i className="bi bi-x-lg" />
            </button>
          )}
        </div>

        <span className="nm-text-secondary self-center text-sm">
          {filteredVideos.length} tutorials
        </span>
      </div>

      {/* Categories */}
      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => setSelectedCategory("all")}
          className={`px-4 py-2 text-sm transition ${
            selectedCategory === "all"
              ? "nm-pill-active rounded-xl"
              : "nm-pill"
          }`}
        >
          All videos
        </button>

        {categories.map((category) => (
          <button
            key={category._id}
            onClick={() => setSelectedCategory(String(category._id))}
            className={`px-4 py-2 text-sm transition ${
              selectedCategory === String(category._id)
                ? "nm-pill-active rounded-xl"
                : "nm-pill"
            }`}
          >
            {category.name}
          </button>
        ))}
      </div>

      {/* Results */}
      {loading ? (
        <div className="nm-text-secondary py-20 text-center">
          <i className="bi bi-arrow-repeat animate-spin text-3xl" />
          <p className="mt-3">Loading tutorials...</p>
        </div>
      ) : error ? (
        <div className="nm-notify-error rounded-2xl p-6 text-center">
          {error}
          <button
            onClick={() => window.location.reload()}
            className="ml-3 underline font-semibold"
          >
            Retry
          </button>
        </div>
      ) : filteredVideos.length === 0 ? (
        <div className="nm-raised rounded-2xl py-20 text-center">
          <i className="bi bi-camera-video nm-text-muted text-4xl" />
          <h3 className="nm-text mt-4 font-semibold">No tutorials found</h3>
          <p className="nm-text-muted mt-2 text-sm">
            Try another search or category.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filteredVideos.map((video) => (
            <VideoCard
              key={video._id}
              video={video}
              onPlay={setSelectedVideo}
            />
          ))}
        </div>
      )}

      <VideoPlayer
        video={selectedVideo}
        onClose={() => setSelectedVideo(null)}
      />
    </div>
  );
}

export default Library;

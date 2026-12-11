import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAdminVideos,
  getCategories,
  getVideoStats,
  updateVideo,
  deleteVideo,
  toggleFeatured,
  updateVideoStatus,
} from "../services/api";
import VideoPlayer from "../components/VideoPlayer";
import VideoSourceFields from "../components/VideoSourceFields";
import { getThumbnail } from "../utils/video";

/* ───────── helper: format date ───────── */
function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/* ═══════════════════ MAIN COMPONENT ═══════════════════ */
function ManageVideos() {
  const navigate = useNavigate();

  /* ── data state ── */
  const [videos, setVideos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState(null);

  /* ── filter / sort / page state ── */
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalVideos, setTotalVideos] = useState(0);
  const LIMIT = 8;

  /* ── UI state ── */
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notification, setNotification] = useState(null);

  /* ── modal state ── */
  const [editVideo, setEditVideo] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [previewVideo, setPreviewVideo] = useState(null);

  /* ── debounce search ── */
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  /* ── notify helper ── */
  const notify = useCallback((msg, type = "success") => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3500);
  }, []);

  /* ── category map ── */
  const categoryMap = useMemo(() => {
    const m = {};
    categories.forEach((c) => (m[String(c._id)] = c.name));
    return m;
  }, [categories]);

  /* ── load categories + stats (once) ── */
  useEffect(() => {
    getCategories()
      .then((r) => setCategories(r.data))
      .catch(() => {});
    loadStats();
  }, []);

  function loadStats() {
    getVideoStats()
      .then((r) => setStats(r.data))
      .catch(() => {});
  }

  /* ── load videos (reactive) ── */
  const loadVideos = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getAdminVideos({
        page,
        limit: LIMIT,
        search: debouncedSearch,
        category: selectedCategory,
        sort: sortBy,
      });
      setVideos(res.data.videos);
      setTotalPages(res.data.totalPages);
      setTotalVideos(res.data.total);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load videos."
      );
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, selectedCategory, sortBy]);

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);

  /* ── handlers ── */
  async function handleToggleFeatured(id) {
    try {
      await toggleFeatured(id);
      notify("Featured status updated");
      loadVideos();
      loadStats();
    } catch {
      notify("Could not update featured status", "error");
    }
  }

  async function handleStatusChange(id, status) {
    try {
      await updateVideoStatus(id, status);
      notify(`Status changed to ${status}`);
      loadVideos();
      loadStats();
    } catch {
      notify("Could not update status", "error");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await deleteVideo(deleteTarget._id);
      notify("Video deleted successfully");
      setDeleteTarget(null);
      loadVideos();
      loadStats();
    } catch (err) {
      notify(
        err.response?.status === 404
          ? "Video no longer exists"
          : "Could not delete video",
        "error"
      );
      setDeleteTarget(null);
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* ── Header ── */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="nm-text text-3xl font-bold">Manage Videos</h1>
          <p className="nm-text-secondary mt-1">
            Search, edit, and organise your video tutorials.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => navigate("/admin/add-video")}
            className="nm-btn-accent px-5 py-2.5"
          >
            <i className="bi bi-plus-lg mr-2" />
            Add Video
          </button>
          <button
            onClick={() => navigate("/admin/dashboard")}
            className="nm-btn px-5 py-2.5"
          >
            <i className="bi bi-arrow-left mr-2" />
            Dashboard
          </button>
        </div>
      </div>

      {/* ── Stats cards ── */}
      {stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Total Videos",
              value: stats.totalVideos,
              icon: "bi-camera-video-fill",
              colorClass: "nm-text-accent",
              bgClass: "nm-bg-accent-soft",
            },
            {
              label: "Published",
              value: stats.publishedVideos,
              icon: "bi-check-circle-fill",
              colorClass: "nm-text-emerald",
              bgClass: "nm-bg-emerald-soft",
            },
            {
              label: "Drafts",
              value: stats.draftVideos,
              icon: "bi-file-earmark-text-fill",
              colorClass: "nm-text-amber",
              bgClass: "nm-bg-amber-soft",
            },
            {
              label: "Categories",
              value: stats.totalCategories,
              icon: "bi-grid-fill",
              colorClass: "nm-text-blue",
              bgClass: "nm-bg-blue-soft",
            },
          ].map((s) => (
            <div
              key={s.label}
              className="nm-raised flex items-center gap-4 rounded-xl p-5"
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${s.bgClass} ${s.colorClass}`}
              >
                <i className={`${s.icon} text-xl`} />
              </div>
              <div>
                <p className="nm-text-secondary text-sm">{s.label}</p>
                <p className="nm-text text-2xl font-bold">{s.value}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Toolbar: search + category + sort ── */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Search */}
        <div className="nm-inset flex flex-1 items-center gap-3 px-4 py-2.5">
          <i className="bi bi-search nm-text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title…"
            className="nm-text w-full bg-transparent text-sm outline-none"
            style={{ color: "var(--nm-text)" }}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="nm-text-muted hover:nm-text"
            >
              <i className="bi bi-x-lg text-sm" />
            </button>
          )}
        </div>

        {/* Category filter */}
        <select
          value={selectedCategory}
          onChange={(e) => {
            setSelectedCategory(e.target.value);
            setPage(1);
          }}
          className="nm-input px-4 py-2.5 text-sm"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={String(c._id)}>
              {c.name}
            </option>
          ))}
        </select>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value);
            setPage(1);
          }}
          className="nm-input px-4 py-2.5 text-sm"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="title-az">Title A–Z</option>
          <option value="title-za">Title Z–A</option>
        </select>
      </div>

      {/* ── Notification ── */}
      {notification && (
        <div
          className={`p-4 font-medium ${
            notification.type === "error"
              ? "nm-notify-error"
              : "nm-notify-success"
          }`}
        >
          <i
            className={`bi ${
              notification.type === "error"
                ? "bi-exclamation-circle"
                : "bi-check-circle"
            } mr-2`}
          />
          {notification.msg}
        </div>
      )}

      {/* ── Table ── */}
      {loading ? (
        <div className="nm-text-secondary py-20 text-center">
          <i className="bi bi-arrow-repeat animate-spin text-3xl" />
          <p className="mt-3">Loading videos…</p>
        </div>
      ) : error ? (
        <div className="nm-notify-error rounded-2xl p-6 text-center">
          {error}
          <button onClick={loadVideos} className="ml-3 underline">
            Retry
          </button>
        </div>
      ) : videos.length === 0 ? (
        <div className="nm-raised rounded-2xl py-20 text-center">
          <i className="bi bi-camera-video nm-text-muted text-4xl" />
          <h3 className="nm-text mt-4 font-semibold">No videos found</h3>
          <p className="nm-text-muted mt-2 text-sm">
            {debouncedSearch || selectedCategory
              ? "Try adjusting your search or filters."
              : "Start by adding your first video."}
          </p>
        </div>
      ) : (
        <div className="nm-table-wrap">
          <table className="w-full text-left text-sm">
            <thead className="nm-thead text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">Video</th>
                <th className="px-4 py-3 hidden md:table-cell">Category</th>
                <th className="px-4 py-3 hidden lg:table-cell">Uploaded</th>
                <th className="px-4 py-3 hidden xl:table-cell">Updated</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 hidden sm:table-cell">Featured</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {videos.map((v) => (
                <tr key={v._id} className="nm-tr transition">
                  {/* Thumbnail + title */}
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={getThumbnail(v)}
                        alt=""
                        className="hidden sm:block h-10 w-16 shrink-0 rounded-lg object-cover"
                        style={{ backgroundColor: "var(--nm-bg-alt)" }}
                        onError={(e) => {
                          e.currentTarget.src =
                            "https://placehold.co/120x68/201b32/ffffff?text=No+Thumb";
                        }}
                      />
                      <span className="nm-text line-clamp-1 font-medium">
                        {v.title}
                      </span>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="nm-text-secondary px-4 py-3 hidden md:table-cell">
                    {categoryMap[String(v.categoryId)] || "—"}
                  </td>

                  {/* Upload date */}
                  <td className="nm-text-muted px-4 py-3 hidden lg:table-cell whitespace-nowrap">
                    {fmtDate(v.createdAt)}
                  </td>

                  {/* Updated date */}
                  <td className="nm-text-muted px-4 py-3 hidden xl:table-cell whitespace-nowrap">
                    {fmtDate(v.updatedAt)}
                  </td>

                  {/* Status */}
                  <td className="px-4 py-3">
                    <select
                      value={v.status || "published"}
                      onChange={(e) =>
                        handleStatusChange(v._id, e.target.value)
                      }
                      className="nm-input px-2 py-1 text-xs cursor-pointer"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                      <option value="unpublished">Unpublished</option>
                    </select>
                  </td>

                  {/* Featured */}
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <button
                      onClick={() => handleToggleFeatured(v._id)}
                      className={`nm-icon-btn h-8 w-8 text-base ${
                        v.isFeatured
                          ? "nm-text-amber"
                          : "nm-text-muted hover:nm-text-amber"
                      }`}
                      title={
                        v.isFeatured
                          ? "Remove from featured"
                          : "Mark as featured"
                      }
                    >
                      <i
                        className={
                          v.isFeatured
                            ? "bi bi-star-fill"
                            : "bi bi-star"
                        }
                      />
                    </button>
                  </td>

                  {/* Actions */}
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setPreviewVideo(v)}
                        className="nm-icon-btn h-8 w-8"
                        title="Preview"
                      >
                        <i className="bi bi-play-circle" />
                      </button>
                      <button
                        onClick={() => setEditVideo(v)}
                        className="nm-icon-btn h-8 w-8 hover:nm-text-accent"
                        title="Edit"
                      >
                        <i className="bi bi-pencil-square" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(v)}
                        className="nm-icon-btn h-8 w-8 hover:nm-text-danger"
                        title="Delete"
                      >
                        <i className="bi bi-trash3" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Pagination ── */}
      {!loading && !error && totalPages > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 text-sm nm-text-secondary">
          <span>
            Showing {videos.length} of {totalVideos} video
            {totalVideos !== 1 ? "s" : ""}
          </span>

          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="nm-btn px-3 py-1.5 text-xs"
            >
              <i className="bi bi-chevron-left mr-1" />
              Prev
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(
                (p) =>
                  p === 1 ||
                  p === totalPages ||
                  Math.abs(p - page) <= 1
              )
              .reduce((acc, p, idx, arr) => {
                if (idx > 0 && p - arr[idx - 1] > 1)
                  acc.push("...");
                acc.push(p);
                return acc;
              }, [])
              .map((item, idx) =>
                item === "..." ? (
                  <span key={`e${idx}`} className="px-1 nm-text-muted">
                    …
                  </span>
                ) : (
                  <button
                    key={item}
                    onClick={() => setPage(item)}
                    className={`px-3 py-1.5 text-xs transition ${
                      item === page
                        ? "nm-pill-active rounded-xl"
                        : "nm-pill"
                    }`}
                  >
                    {item}
                  </button>
                )
              )}

            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="nm-btn px-3 py-1.5 text-xs"
            >
              Next
              <i className="bi bi-chevron-right ml-1" />
            </button>
          </div>
        </div>
      )}

      {/* ══════════ Edit Modal ══════════ */}
      {editVideo && (
        <EditModal
          video={editVideo}
          categories={categories}
          onClose={() => setEditVideo(null)}
          onSaved={() => {
            setEditVideo(null);
            notify("Video updated successfully");
            loadVideos();
            loadStats();
          }}
          onError={(msg) => notify(msg, "error")}
        />
      )}

      {/* ══════════ Delete Confirmation ══════════ */}
      {deleteTarget && (
        <DeleteConfirm
          video={deleteTarget}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
      )}

      {/* ══════════ Video Preview ══════════ */}
      {previewVideo && (
        <VideoPlayer
          video={{
            ...previewVideo,
            categoryName:
              categoryMap[String(previewVideo.categoryId)] ||
              "Uncategorized",
          }}
          onClose={() => setPreviewVideo(null)}
        />
      )}
    </div>
  );
}

/* ═══════════════════ EDIT MODAL ═══════════════════ */
function EditModal({
  video,
  categories,
  onClose,
  onSaved,
  onError,
}) {
  const [form, setForm] = useState({
    title: video.title || "",
    description: video.description || "",
    videoUrl: video.videoUrl || "",
    categoryId: video.categoryId || "",
    sourceType: video.sourceType || "youtube",
    accessType: video.accessType || "public",
    thumbnail: video.thumbnail || "",
    status: video.status || "published",
    isFeatured: video.isFeatured || false,
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({
      ...f,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function setField(name, value) {
    setForm((f) => ({ ...f, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (
      !form.title.trim() ||
      !form.description.trim() ||
      !form.videoUrl.trim() ||
      !form.categoryId
    ) {
      onError("All fields are required");
      return;
    }
    setSaving(true);
    try {
      await updateVideo(video._id, form);
      onSaved();
    } catch (err) {
      onError(
        err.response?.data?.message || "Could not update video"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="nm-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="nm-raised-lg max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="nm-divider flex items-center justify-between border-b p-5">
          <h2 className="nm-text text-xl font-bold">Edit Video</h2>
          <button
            onClick={onClose}
            className="nm-icon-btn h-9 w-9"
          >
            <i className="bi bi-x-lg" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          <div>
            <label className="nm-text-secondary mb-2 block text-sm font-medium">
              Video Title
            </label>
            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              className="nm-input w-full px-4 py-3"
            />
          </div>

          <div>
            <label className="nm-text-secondary mb-2 block text-sm font-medium">
              Description
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="4"
              required
              className="nm-input w-full px-4 py-3"
            />
          </div>

          <VideoSourceFields
            form={form}
            setField={setField}
            onBusyChange={setUploading}
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="nm-text-secondary mb-2 block text-sm font-medium">
                Category
              </label>
              <select
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                required
                className="nm-input w-full px-4 py-3"
              >
                <option value="">Select a category</option>
                {categories.map((c) => (
                  <option key={c._id} value={String(c._id)}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="nm-text-secondary mb-2 block text-sm font-medium">
                Publishing Status
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="nm-input w-full px-4 py-3"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="unpublished">Unpublished</option>
              </select>
            </div>
          </div>

          <div>
            <label className="nm-text-secondary mb-2 block text-sm font-medium">
              Who can watch this video?
            </label>
            <select
              name="accessType"
              value={form.accessType}
              onChange={handleChange}
              className="nm-input w-full px-4 py-3"
            >
              <option value="public">Everyone (public)</option>
              <option value="course">
                Only learners enrolled in this course
              </option>
            </select>
            <p className="nm-text-muted mt-2 text-xs">
              Enrolled access is controlled per learner in Admin → Learner
              Access.
            </p>
          </div>

          <div>
            <label className="nm-text-secondary mb-2 block text-sm font-medium">
              Custom Thumbnail URL{" "}
              <span className="nm-text-muted font-normal">(optional)</span>
            </label>
            <input
              type="url"
              name="thumbnail"
              value={form.thumbnail}
              onChange={handleChange}
              placeholder="https://example.com/thumbnail.jpg"
              className="nm-input w-full px-4 py-3"
            />
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              name="isFeatured"
              checked={form.isFeatured}
              onChange={handleChange}
              className="h-4 w-4 accent-violet-500"
            />
            <span className="nm-text-secondary text-sm">Mark as Featured</span>
          </label>

          {/* Thumbnail preview */}
          <div>
            <p className="nm-text-secondary mb-2 text-sm font-medium">
              Thumbnail Preview
            </p>
            <img
              src={getThumbnail(
                {
                  ...video,
                  videoUrl: form.videoUrl,
                  sourceType: form.sourceType,
                  thumbnail: form.thumbnail,
                },
                224
              )}
              alt="Thumbnail"
              className="h-32 w-56 rounded-lg object-cover"
              style={{ backgroundColor: "var(--nm-bg-alt)" }}
              onError={(e) => {
                e.currentTarget.src =
                  "https://placehold.co/224x128/201b32/ffffff?text=No+Thumb";
              }}
            />
          </div>

          <div className="nm-divider flex flex-wrap gap-3 pt-3 border-t">
            <button
              type="submit"
              disabled={saving || uploading}
              className="nm-btn-accent px-6 py-3"
            >
              {uploading
                ? "Uploading video…"
                : saving
                  ? "Saving…"
                  : "Save Changes"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="nm-btn px-6 py-3"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ═══════════════════ DELETE CONFIRM ═══════════════════ */
function DeleteConfirm({ video, onCancel, onConfirm }) {
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    await onConfirm();
    setDeleting(false);
  }

  return (
    <div
      className="nm-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <div
        className="nm-raised-lg w-full max-w-md rounded-2xl p-6 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="nm-bg-danger-soft nm-text-danger mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full text-2xl">
          <i className="bi bi-exclamation-triangle-fill" />
        </div>

        <h3 className="nm-text text-lg font-bold">Delete Video?</h3>
        <p className="nm-text-secondary mt-2 text-sm">
          Are you sure you want to delete{" "}
          <span className="nm-text font-semibold">
            "{video.title}"
          </span>
          ? This action cannot be undone.
        </p>

        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={onCancel}
            disabled={deleting}
            className="nm-btn px-5 py-2.5"
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="nm-btn-danger px-5 py-2.5"
          >
            {deleting ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ManageVideos;

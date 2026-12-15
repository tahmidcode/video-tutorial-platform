import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getVideoStats } from "../services/api";

function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getVideoStats()
      .then((r) => setStats(r.data))
      .catch((err) => {
        setError(
          err.response?.data?.message ||
            "Could not load statistics. Please sign in again."
        );
      });
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem("adminToken");
    navigate("/admin");
  };

  return (
    <div className="p-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="nm-text text-3xl font-bold">Admin Dashboard</h1>
          <p className="nm-text-secondary mt-2">
            Welcome! Manage your video tutorials here.
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="nm-btn-danger px-5 py-2.5"
        >
          <i className="bi bi-box-arrow-right mr-2" />
          Logout
        </button>
      </div>

      {/* ── Live Stats ── */}
      {error && (
        <p className="nm-notify-error mb-6 rounded-xl p-3 text-sm">
          <i className="bi bi-exclamation-circle mr-2" />
          {error}
        </p>
      )}
      {!stats && !error && (
        <p className="nm-text-muted mb-6 text-sm">Loading statistics...</p>
      )}
      {stats && (
        <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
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

      {/* ── Action Cards ── */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <button
          onClick={() => navigate("/admin/manage-videos")}
          className="nm-raised rounded-xl p-6 text-left transition hover:-translate-y-0.5"
        >
          <div className="nm-bg-accent-soft nm-text-accent mb-4 flex h-12 w-12 items-center justify-center rounded-xl">
            <i className="bi bi-camera-video text-2xl" />
          </div>
          <h2 className="nm-text text-xl font-semibold">Manage Videos</h2>
          <p className="nm-text-muted mt-2 text-sm">
            Search, edit, delete and organise video tutorials.
          </p>
        </button>

        <button
          onClick={() => navigate("/admin/add-video")}
          className="nm-raised rounded-xl p-6 text-left transition hover:-translate-y-0.5"
        >
          <div className="nm-bg-emerald-soft nm-text-emerald mb-4 flex h-12 w-12 items-center justify-center rounded-xl">
            <i className="bi bi-plus-circle text-2xl" />
          </div>
          <h2 className="nm-text text-xl font-semibold">Add Video</h2>
          <p className="nm-text-muted mt-2 text-sm">
            Add a new tutorial to your video library.
          </p>
        </button>

        <button
          onClick={() => navigate("/admin/users")}
          className="nm-raised rounded-xl p-6 text-left transition hover:-translate-y-0.5"
        >
          <div className="nm-bg-amber-soft nm-text-amber mb-4 flex h-12 w-12 items-center justify-center rounded-xl">
            <i className="bi bi-people-fill text-2xl" />
          </div>
          <h2 className="nm-text text-xl font-semibold">Learner Access</h2>
          <p className="nm-text-muted mt-2 text-sm">
            Assign courses and control what each learner can watch.
          </p>
        </button>

        <button
          onClick={() => navigate("/admin/branding")}
          className="nm-raised rounded-xl p-6 text-left transition hover:-translate-y-0.5"
        >
          <div className="nm-bg-blue-soft nm-text-blue mb-4 flex h-12 w-12 items-center justify-center rounded-xl">
            <i className="bi bi-palette text-2xl" />
          </div>
          <h2 className="nm-text text-xl font-semibold">White Label</h2>
          <p className="nm-text-muted mt-2 text-sm">
            Rebrand the platform with your name, logo and colour.
          </p>
        </button>
      </div>
    </div>
  );
}

export default AdminDashboard;

import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAdminUsers,
  getCategories,
  updateAdminUser,
} from "../services/api";

function fmtDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function AdminUsers() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notification, setNotification] = useState(null);
  const [editUser, setEditUser] = useState(null);
  const LIMIT = 10;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    getCategories()
      .then((response) => setCategories(response.data))
      .catch(() => {});
  }, []);

  const notify = useCallback((msg, type = "success") => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3500);
  }, []);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getAdminUsers({
        page,
        limit: LIMIT,
        search: debouncedSearch,
      });
      setUsers(response.data.users);
      setTotalPages(response.data.totalPages);
      setTotal(response.data.total);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load learners.");
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="nm-text text-3xl font-bold">Learner Access</h1>
          <p className="nm-text-secondary mt-1">
            Choose which courses each learner has access to.
          </p>
        </div>
        <button
          onClick={() => navigate("/admin/dashboard")}
          className="nm-btn px-5 py-2.5"
        >
          <i className="bi bi-arrow-left mr-2" />
          Dashboard
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="nm-raised flex items-center gap-4 rounded-xl p-5">
          <div className="nm-bg-accent-soft nm-text-accent flex h-12 w-12 shrink-0 items-center justify-center rounded-xl">
            <i className="bi bi-people-fill text-xl" />
          </div>
          <div>
            <p className="nm-text-secondary text-sm">Total Learners</p>
            <p className="nm-text text-2xl font-bold">{total}</p>
          </div>
        </div>

        <div className="nm-raised flex items-center gap-4 rounded-xl p-5">
          <div className="nm-bg-blue-soft nm-text-blue flex h-12 w-12 shrink-0 items-center justify-center rounded-xl">
            <i className="bi bi-journal-bookmark-fill text-xl" />
          </div>
          <div>
            <p className="nm-text-secondary text-sm">Available Courses</p>
            <p className="nm-text text-2xl font-bold">{categories.length}</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="nm-inset flex items-center gap-3 px-4 py-2.5">
        <i className="bi bi-search nm-text-muted" />
        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search learners by name or email…"
          className="nm-text w-full bg-transparent text-sm outline-none"
          style={{ color: "var(--nm-text)" }}
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="nm-text-muted hover:nm-text"
            type="button"
          >
            <i className="bi bi-x-lg text-sm" />
          </button>
        )}
      </div>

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

      {loading ? (
        <div className="nm-text-secondary py-20 text-center">
          <i className="bi bi-arrow-repeat animate-spin text-3xl" />
          <p className="mt-3">Loading learners…</p>
        </div>
      ) : error ? (
        <div className="nm-notify-error rounded-2xl p-6 text-center">
          {error}
          <button onClick={loadUsers} className="ml-3 underline">
            Retry
          </button>
        </div>
      ) : users.length === 0 ? (
        <div className="nm-raised rounded-2xl py-20 text-center">
          <i className="bi bi-people nm-text-muted text-4xl" />
          <h3 className="nm-text mt-4 font-semibold">No learners found</h3>
          <p className="nm-text-muted mt-2 text-sm">
            {debouncedSearch
              ? "Try a different search term."
              : "Registered learners will appear here."}
          </p>
        </div>
      ) : (
        <div className="nm-table-wrap">
          <table className="w-full text-left text-sm">
            <thead className="nm-thead text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3">Learner</th>
                <th className="px-4 py-3 hidden md:table-cell">Courses</th>
                <th className="px-4 py-3">Access</th>
                <th className="px-4 py-3 hidden lg:table-cell">Joined</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id} className="nm-tr transition">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="nm-bg-accent-soft nm-text-accent flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold"
                      >
                        {(user.name || "?").charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="nm-text truncate font-medium">
                          {user.name || "Unnamed learner"}
                        </p>
                        <p className="nm-text-muted truncate text-xs">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3 hidden md:table-cell">
                    <div className="flex flex-wrap gap-1.5">
                      {user.courseNames.length === 0 ? (
                        <span className="nm-text-muted text-xs">No courses</span>
                      ) : (
                        user.courseNames.slice(0, 3).map((name) => (
                          <span
                            key={name}
                            className="nm-bg-blue-soft nm-text-blue rounded-md px-2 py-0.5 text-xs font-medium"
                          >
                            {name}
                          </span>
                        ))
                      )}
                      {user.courseNames.length > 3 && (
                        <span className="nm-text-muted text-xs">
                          +{user.courseNames.length - 3} more
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    {user.accessAll ? (
                      <span className="nm-text-emerald text-xs font-semibold">
                        <i className="bi bi-unlock-fill mr-1" />
                        Full library
                      </span>
                    ) : user.courses.length > 0 ? (
                      <span className="nm-text-amber text-xs font-semibold">
                        <i className="bi bi-lock-fill mr-1" />
                        {user.courses.length} course
                        {user.courses.length !== 1 ? "s" : ""}
                      </span>
                    ) : (
                      <span className="nm-text-muted text-xs">
                        Public videos only
                      </span>
                    )}
                  </td>

                  <td className="nm-text-muted px-4 py-3 hidden lg:table-cell whitespace-nowrap">
                    {fmtDate(user.createdAt)}
                  </td>

                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => setEditUser(user)}
                      className="nm-btn px-3 py-1.5 text-xs"
                    >
                      <i className="bi bi-sliders mr-1" />
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {!loading && !error && totalPages > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 text-sm nm-text-secondary">
          <span>
            Showing {users.length} of {total} learner{total !== 1 ? "s" : ""}
          </span>

          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
              className="nm-btn px-3 py-1.5 text-xs"
            >
              <i className="bi bi-chevron-left mr-1" />
              Prev
            </button>
            <span className="px-2 text-xs">
              Page {page} of {totalPages}
            </span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((current) => current + 1)}
              className="nm-btn px-3 py-1.5 text-xs"
            >
              Next
              <i className="bi bi-chevron-right ml-1" />
            </button>
          </div>
        </div>
      )}

      {editUser && (
        <EditAccessModal
          user={editUser}
          categories={categories}
          onClose={() => setEditUser(null)}
          onSaved={() => {
            setEditUser(null);
            notify("Learner access updated successfully");
            loadUsers();
          }}
          onError={(message) => notify(message, "error")}
        />
      )}
    </div>
  );
}

function EditAccessModal({ user, categories, onClose, onSaved, onError }) {
  const [name, setName] = useState(user.name || "");
  const [courses, setCourses] = useState(
    (user.courses || []).map(String)
  );
  const [accessAll, setAccessAll] = useState(!!user.accessAll);
  const [saving, setSaving] = useState(false);

  function toggleCourse(id) {
    const value = String(id);
    setCourses((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await updateAdminUser(user._id, { name, courses, accessAll });
      onSaved();
    } catch (err) {
      onError(err.response?.data?.message || "Could not update learner");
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
        onClick={(event) => event.stopPropagation()}
      >
        <div className="nm-divider flex items-center justify-between border-b p-5">
          <div className="min-w-0">
            <h2 className="nm-text text-xl font-bold">Manage Access</h2>
            <p className="nm-text-muted truncate text-sm">{user.email}</p>
          </div>
          <button onClick={onClose} className="nm-icon-btn h-9 w-9">
            <i className="bi bi-x-lg" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          <div>
            <label className="nm-text-secondary mb-2 block text-sm font-medium">
              Learner Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="nm-input w-full px-4 py-3"
            />
          </div>

          <label className="nm-raised-sm flex cursor-pointer items-center justify-between gap-4 rounded-xl p-4">
            <div>
              <p className="nm-text text-sm font-semibold">
                Full library access
              </p>
              <p className="nm-text-muted mt-1 text-xs">
                Grants every video, including course-restricted ones, regardless
                of enrolled courses.
              </p>
            </div>
            <input
              type="checkbox"
              checked={accessAll}
              onChange={(event) => setAccessAll(event.target.checked)}
              className="h-5 w-5 shrink-0 accent-violet-500"
            />
          </label>

          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="nm-text-secondary text-sm font-medium">
                  Courses taken
                </p>
                <p className="nm-text-muted text-xs">
                  Each course unlocks its course-restricted videos.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCourses(categories.map((category) => String(category._id)))
                  }
                  className="nm-btn px-3 py-1.5 text-xs"
                >
                  Select all
                </button>
                <button
                  type="button"
                  onClick={() => setCourses([])}
                  className="nm-btn px-3 py-1.5 text-xs"
                >
                  Clear
                </button>
              </div>
            </div>

            {categories.length === 0 ? (
              <p className="nm-text-muted text-sm">
                No courses have been created yet.
              </p>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                {categories.map((category) => {
                  const id = String(category._id);
                  const checked = courses.includes(id);
                  return (
                    <label
                      key={id}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
                        checked ? "nm-bg-accent-soft nm-text" : "nm-inset nm-text-secondary"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCourse(id)}
                        className="h-4 w-4 shrink-0 accent-violet-500"
                      />
                      <span className="truncate">{category.name}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          <div className="nm-divider flex flex-wrap gap-3 border-t pt-3">
            <button
              type="submit"
              disabled={saving}
              className="nm-btn-accent px-6 py-3"
            >
              {saving ? "Saving…" : "Save Access"}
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

export default AdminUsers;

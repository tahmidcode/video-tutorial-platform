import { useEffect, useRef, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { updateProfile } from "../services/api";
import { imageFileToDataUrl } from "../utils/image";

function Profile() {
  const { user, loading, updateUser } = useAuth();
  const fileInputRef = useRef(null);

  const [name, setName] = useState(user?.name || "");
  const [avatar, setAvatar] = useState(user?.avatar || "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setName(user?.name || "");
    setAvatar(user?.avatar || "");
  }, [user]);

  if (loading) {
    return (
      <div className="p-6">
        <p className="nm-text-muted text-sm">Loading profile...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const initial = user.name?.charAt(0)?.toUpperCase() || "U";
  const preview = avatar;

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError("");
    setSuccess("");
    try {
      const dataUrl = await imageFileToDataUrl(file, {
        maxWidth: 320,
        maxHeight: 320,
        square: true,
      });
      setAvatar(dataUrl);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const res = await updateProfile({ name, avatar });
      updateUser(res.data.user);
      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h2 className="nm-text text-lg font-bold">My Profile</h2>
        <p className="nm-text-muted mt-1 text-sm">
          Update your display name and profile picture.
        </p>
      </div>

      <form onSubmit={handleSave} className="nm-raised max-w-2xl rounded-2xl p-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl text-3xl font-bold text-white shadow-md nm-inset">
            {preview ? (
              <img
                src={preview}
                alt={name || user.name}
                className="h-full w-full object-cover"
              />
            ) : (
              initial
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="nm-btn px-4 py-2.5 text-xs font-semibold"
            >
              <i className="bi bi-camera-fill mr-2" />
              Upload picture
            </button>
            {preview && (
              <button
                type="button"
                onClick={() => setAvatar("")}
                className="nm-btn px-4 py-2.5 text-xs font-semibold nm-text-danger"
              >
                <i className="bi bi-trash3-fill mr-2" />
                Remove
              </button>
            )}
            <p className="nm-text-muted w-full text-xs">
              Square images work best. Pictures are compressed automatically.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5">
          <div>
            <label className="nm-text-secondary mb-2 block text-sm">
              Display Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={60}
              required
              className="nm-input w-full px-4 py-3"
            />
          </div>

          <div>
            <label className="nm-text-secondary mb-2 block text-sm">
              Email Address
            </label>
            <input
              type="email"
              value={user.email}
              readOnly
              className="nm-input w-full cursor-not-allowed px-4 py-3 opacity-70"
            />
          </div>

          <div>
            <label className="nm-text-secondary mb-2 block text-sm">
              Account Type
            </label>
            <div className="nm-inset inline-flex rounded-xl px-4 py-2 text-sm capitalize nm-text-secondary">
              {user.role}
            </div>
          </div>
        </div>

        {error && (
          <p className="nm-notify-error mt-5 p-3 text-sm">
            <i className="bi bi-exclamation-circle mr-2" />
            {error}
          </p>
        )}
        {success && (
          <p className="nm-notify-success mt-5 p-3 text-sm">
            <i className="bi bi-check-circle-fill mr-2" />
            {success}
          </p>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="nm-btn-accent px-5 py-3 text-sm"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default Profile;

import { useEffect, useRef, useState } from "react";
import { useBranding } from "../context/BrandingContext";
import { updateBranding } from "../services/api";
import { imageFileToDataUrl } from "../utils/image";

function BrandingSettings() {
  const { brand, refresh } = useBranding();
  const fileInputRef = useRef(null);

  const [appName, setAppName] = useState(brand.appName);
  const [tagline, setTagline] = useState(brand.tagline);
  const [logo, setLogo] = useState(brand.logo);
  const [accentColor, setAccentColor] = useState(brand.accentColor || "#b4532a");
  const [customAccent, setCustomAccent] = useState(Boolean(brand.accentColor));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setAppName(brand.appName);
    setTagline(brand.tagline);
    setLogo(brand.logo);
    setAccentColor(brand.accentColor || "#b4532a");
    setCustomAccent(Boolean(brand.accentColor));
  }, [brand]);

  const initial = appName?.charAt(0)?.toUpperCase() || "V";

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError("");
    setSuccess("");
    try {
      const dataUrl = await imageFileToDataUrl(file, {
        maxWidth: 512,
        maxHeight: 512,
        quality: 0.9,
      });
      setLogo(dataUrl);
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
      const res = await updateBranding({
        appName,
        tagline,
        logo,
        accentColor: customAccent ? accentColor : "",
      });
      await refresh();
      setSuccess(res.data.message || "Branding updated successfully.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not update branding.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h2 className="nm-text text-lg font-bold">White Label Branding</h2>
        <p className="nm-text-muted mt-1 text-sm">
          Rebrand this platform for your business or for a client deployment.
          Changes apply instantly across the whole app.
        </p>
      </div>

      <form onSubmit={handleSave} className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="nm-raised space-y-6 rounded-2xl p-6">
          <div>
            <label className="nm-text-secondary mb-2 block text-sm">
              Platform Name
            </label>
            <input
              type="text"
              value={appName}
              onChange={(event) => setAppName(event.target.value)}
              maxLength={60}
              required
              className="nm-input w-full px-4 py-3"
            />
          </div>

          <div>
            <label className="nm-text-secondary mb-2 block text-sm">
              Tagline
            </label>
            <input
              type="text"
              value={tagline}
              onChange={(event) => setTagline(event.target.value)}
              maxLength={140}
              placeholder="Learn. Build. Grow."
              className="nm-input w-full px-4 py-3"
            />
          </div>

          <div>
            <label className="nm-text-secondary mb-3 block text-sm">
              Logo
            </label>
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl nm-inset text-2xl font-bold text-white">
                {logo ? (
                  <img
                    src={logo}
                    alt="Brand logo preview"
                    className="h-full w-full object-contain"
                  />
                ) : (
                  initial
                )}
              </div>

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
                <i className="bi bi-upload mr-2" />
                Upload logo
              </button>
              {logo && (
                <button
                  type="button"
                  onClick={() => setLogo("")}
                  className="nm-btn px-4 py-2.5 text-xs font-semibold nm-text-danger"
                >
                  <i className="bi bi-trash3-fill mr-2" />
                  Remove
                </button>
              )}
            </div>
            <p className="nm-text-muted mt-2 text-xs">
              Transparent PNG or WebP with a square canvas works best. The image
              is compressed automatically.
            </p>
          </div>

          <div>
            <label className="nm-text-secondary mb-3 block text-sm">
              Accent Colour
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="color"
                value={accentColor}
                onChange={(event) => {
                  setAccentColor(event.target.value);
                  setCustomAccent(true);
                }}
                className="nm-input h-11 w-16 cursor-pointer p-1"
                aria-label="Accent colour"
              />
              <input
                type="text"
                value={accentColor}
                onChange={(event) => {
                  setAccentColor(event.target.value);
                  setCustomAccent(true);
                }}
                pattern="^#[0-9a-fA-F]{6}$"
                className="nm-input w-32 px-3 py-2.5 text-sm"
              />
              <button
                type="button"
                onClick={() => setCustomAccent(false)}
                className={`nm-btn px-3 py-2 text-xs font-semibold ${
                  customAccent ? "" : "nm-text-accent"
                }`}
              >
                Use default
              </button>
            </div>
            <p className="nm-text-muted mt-2 text-xs">
              Leave this on the default copper tone unless you need a specific
              brand colour.
            </p>
          </div>

          {error && (
            <p className="nm-notify-error p-3 text-sm">
              <i className="bi bi-exclamation-circle mr-2" />
              {error}
            </p>
          )}
          {success && (
            <p className="nm-notify-success p-3 text-sm">
              <i className="bi bi-check-circle-fill mr-2" />
              {success}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="nm-btn-accent px-5 py-3 text-sm"
            >
              {saving ? "Saving..." : "Save Branding"}
            </button>
          </div>
        </div>

        {/* Live preview */}
        <div className="nm-raised h-fit rounded-2xl p-6">
          <p className="nm-text-muted mb-4 text-xs font-bold uppercase tracking-widest">
            Preview
          </p>
          <div className="nm-bg-accent-soft flex flex-col items-center rounded-2xl p-6 text-center">
            <div
              className="mb-4 flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl text-xl font-bold text-white shadow-md"
              style={{ backgroundColor: logo ? "transparent" : "var(--nm-accent)" }}
            >
              {logo ? (
                <img
                  src={logo}
                  alt=""
                  className="h-full w-full object-contain"
                />
              ) : (
                initial
              )}
            </div>
            <h3 className="nm-text text-lg font-bold">{appName || "Your brand"}</h3>
            <p className="nm-text-muted mt-1 text-xs">
              {tagline || "Your tagline appears here"}
            </p>
          </div>
          <div
            className="mt-5 rounded-xl px-4 py-3 text-center text-sm font-semibold text-white"
            style={{
              backgroundColor: customAccent ? accentColor : "var(--nm-accent)",
            }}
          >
            Primary action button
          </div>
        </div>
      </form>
    </div>
  );
}

export default BrandingSettings;

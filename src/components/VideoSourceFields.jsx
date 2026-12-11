import { useRef, useState } from "react";
import { uploadVideoFile } from "../services/api";

const SOURCE_OPTIONS = [
  {
    id: "youtube",
    label: "YouTube",
    icon: "bi-youtube",
    color: "#ff0033",
    placeholder: "https://www.youtube.com/watch?v=...",
  },
  {
    id: "vimeo",
    label: "Vimeo",
    icon: "bi-vimeo",
    color: "#1ab7ea",
    placeholder: "https://vimeo.com/123456789",
  },
  {
    id: "url",
    label: "Direct Link",
    icon: "bi-link-45deg",
    color: "#6366f1",
    placeholder: "https://example.com/video.mp4",
  },
  {
    id: "upload",
    label: "Upload File",
    icon: "bi-cloud-arrow-up-fill",
    color: "#10b981",
    placeholder: "",
  },
];

const MAX_SIZE = 300 * 1024 * 1024; // 300 MB

function fileNameFromUrl(url = "") {
  if (!url) return "";
  try {
    return decodeURIComponent(url.split("?")[0].split("/").pop() || "");
  } catch {
    return "";
  }
}

function VideoSourceFields({ form, setField, onBusyChange }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadError, setUploadError] = useState("");

  const activeSource = form.sourceType || "youtube";
  const activeOption =
    SOURCE_OPTIONS.find((option) => option.id === activeSource) ||
    SOURCE_OPTIONS[0];

  function setBusy(value) {
    setUploading(value);
    onBusyChange?.(value);
  }

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (file.size > MAX_SIZE) {
      setUploadError("The file is too large. Maximum size is 300 MB.");
      return;
    }

    setUploadError("");
    setBusy(true);
    setProgress(0);

    try {
      const response = await uploadVideoFile(file, (evt) => {
        if (evt.total) {
          setProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      });
      setField("videoUrl", response.data.url);
      setProgress(100);
    } catch (error) {
      setUploadError(
        error.response?.data?.message ||
          "Upload failed. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  function handleSourceChange(id) {
    if (id === activeSource) return;
    setField("sourceType", id);
    setField("videoUrl", "");
    setUploadError("");
    setProgress(0);
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="nm-text-secondary mb-2 block text-sm font-medium">
          Video Source
        </label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {SOURCE_OPTIONS.map((option) => {
            const active = option.id === activeSource;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => handleSourceChange(option.id)}
                className={`flex flex-col items-center gap-1.5 rounded-xl px-3 py-3 text-xs font-semibold transition ${
                  active ? "nm-btn-accent text-white" : "nm-btn nm-text-secondary"
                }`}
                style={active ? { backgroundColor: option.color } : undefined}
              >
                <i
                  className={`bi ${option.icon} text-lg`}
                  style={!active ? { color: option.color } : undefined}
                />
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {activeSource === "upload" ? (
        <div>
          <label className="nm-text-secondary mb-2 block text-sm font-medium">
            Video File
          </label>

          <input
            ref={fileInputRef}
            type="file"
            accept="video/*,.mkv,.avi"
            onChange={handleFileChange}
            className="hidden"
          />

          {form.videoUrl ? (
            <div className="nm-inset flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <i className="bi bi-file-earmark-play-fill nm-text-emerald text-xl" />
                <div className="min-w-0">
                  <p className="nm-text truncate text-sm font-medium">
                    {fileNameFromUrl(form.videoUrl) || "Uploaded video"}
                  </p>
                  <p className="nm-text-muted text-xs">
                    File uploaded and ready to use
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="nm-btn px-3 py-1.5 text-xs"
                >
                  Replace
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setField("videoUrl", "");
                    setProgress(0);
                  }}
                  className="nm-icon-btn h-8 w-8 hover:nm-text-danger"
                  title="Remove file"
                >
                  <i className="bi bi-trash3 text-sm" />
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="nm-inset flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-8 text-center transition hover:opacity-80"
              style={{ borderColor: "var(--nm-border)" }}
            >
              <i className="bi bi-cloud-arrow-up nm-text-accent text-2xl" />
              <span className="nm-text text-sm font-semibold">
                {uploading ? "Uploading…" : "Choose a video file to upload"}
              </span>
              <span className="nm-text-muted text-xs">
                MP4, WebM, OGG, MOV, MKV or AVI · Max 300 MB
              </span>
            </button>
          )}

          {uploading && (
            <div className="mt-3">
              <div
                className="h-2 w-full overflow-hidden rounded-full"
                style={{ backgroundColor: "var(--nm-bg-alt)" }}
              >
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${progress}%`,
                    backgroundColor: "var(--nm-accent)",
                  }}
                />
              </div>
              <p className="nm-text-muted mt-1 text-xs">
                Uploading… {progress}%
              </p>
            </div>
          )}

          {uploadError && (
            <p className="nm-text-danger mt-2 text-xs font-medium">
              {uploadError}
            </p>
          )}
        </div>
      ) : (
        <div>
          <label className="nm-text-secondary mb-2 block text-sm font-medium">
            {activeOption.label} Video URL
          </label>
          <input
            type="url"
            name="videoUrl"
            value={form.videoUrl || ""}
            onChange={(event) => setField("videoUrl", event.target.value)}
            placeholder={activeOption.placeholder}
            required
            className="nm-input w-full px-4 py-3"
          />
          <p className="nm-text-muted mt-2 text-xs">
            {activeSource === "youtube" &&
              "Paste a regular YouTube watch link, share link or Shorts link."}
            {activeSource === "vimeo" &&
              "Paste a Vimeo video link (e.g. vimeo.com/123456789)."}
            {activeSource === "url" &&
              "Paste a direct link to a video file ending in .mp4, .webm or .ogg."}
          </p>
        </div>
      )}
    </div>
  );
}

export default VideoSourceFields;

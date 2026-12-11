import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { addVideo, getCategories } from "../services/api";
import VideoSourceFields from "../components/VideoSourceFields";
import { getYouTubeId, getVimeoId, getThumbnail } from "../utils/video";

const emptyForm = {
  title: "",
  description: "",
  videoUrl: "",
  categoryId: "",
  sourceType: "youtube",
  accessType: "public",
  thumbnail: "",
};

function AddVideo() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState(emptyForm);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await getCategories();
        setCategories(response.data);
      } catch (err) {
        console.error("Category loading error:", err);
        setError("Unable to load categories.");
      }
    };

    fetchCategories();
  }, []);

  const setField = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setField(name, value);
  };

  const validateSource = () => {
    if (!formData.videoUrl.trim()) {
      return formData.sourceType === "upload"
        ? "Please upload a video file."
        : "Please enter a video URL.";
    }

    if (
      formData.sourceType === "youtube" &&
      !getYouTubeId(formData.videoUrl)
    ) {
      return "Please enter a valid YouTube video link.";
    }

    if (formData.sourceType === "vimeo" && !getVimeoId(formData.videoUrl)) {
      return "Please enter a valid Vimeo video link.";
    }

    if (
      formData.sourceType === "url" &&
      !/^https?:\/\//i.test(formData.videoUrl)
    ) {
      return "Please enter a valid direct video URL (starting with http:// or https://).";
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const sourceError = validateSource();
    if (sourceError) {
      setError(sourceError);
      return;
    }

    setLoading(true);

    try {
      await addVideo(formData);

      setSuccess("Video added successfully!");
      setFormData(emptyForm);
    } catch (err) {
      console.error("Add video error:", err);
      setError(err.response?.data?.message || "Unable to add video.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl p-6">
      <div className="mb-8">
        <h1 className="nm-text text-3xl font-bold">Add New Video</h1>
        <p className="nm-text-secondary mt-2">
          Add a new tutorial from YouTube, Vimeo, a direct link, or by
          uploading a video file.
        </p>
      </div>

      {error && (
        <div className="nm-notify-error mb-5 p-4">
          <i className="bi bi-exclamation-circle mr-2" />
          {error}
        </div>
      )}

      {success && (
        <div className="nm-notify-success mb-5 p-4">
          <i className="bi bi-check-circle mr-2" />
          {success}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="nm-raised space-y-5 rounded-2xl p-6 md:p-8"
      >
        <div>
          <label className="nm-text-secondary mb-2 block text-sm font-medium">
            Video Title
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter tutorial title"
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
            value={formData.description}
            onChange={handleChange}
            placeholder="Write a short description..."
            rows="4"
            required
            className="nm-input w-full px-4 py-3"
          />
        </div>

        <VideoSourceFields
          form={formData}
          setField={setField}
          onBusyChange={setUploading}
        />

        <div>
          <label className="nm-text-secondary mb-2 block text-sm font-medium">
            Category / Course
          </label>

          <select
            name="categoryId"
            value={formData.categoryId}
            onChange={handleChange}
            required
            className="nm-input w-full px-4 py-3"
          >
            <option value="">Select a category</option>

            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="nm-text-secondary mb-2 block text-sm font-medium">
            Who can watch this video?
          </label>
          <select
            name="accessType"
            value={formData.accessType}
            onChange={handleChange}
            className="nm-input w-full px-4 py-3"
          >
            <option value="public">Everyone (public)</option>
            <option value="course">
              Only learners enrolled in this course
            </option>
          </select>
          <p className="nm-text-muted mt-2 text-xs">
            Course-restricted videos are visible to learners who have this
            category assigned to them in Admin → Learner Access.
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
            value={formData.thumbnail}
            onChange={handleChange}
            placeholder="https://example.com/thumbnail.jpg"
            className="nm-input w-full px-4 py-3"
          />
        </div>

        {/* Thumbnail preview */}
        <div>
          <p className="nm-text-secondary mb-2 text-sm font-medium">
            Thumbnail Preview
          </p>
          <img
            src={getThumbnail(formData, 224)}
            alt="Thumbnail preview"
            className="h-32 w-56 rounded-lg object-cover"
            style={{ backgroundColor: "var(--nm-bg-alt)" }}
            onError={(event) => {
              event.currentTarget.src =
                "https://placehold.co/224x128/201b32/ffffff?text=No+Thumb";
            }}
          />
        </div>

        <div className="flex flex-wrap gap-3 pt-3">
          <button
            type="submit"
            disabled={
              loading || uploading || categories.length === 0
            }
            className="nm-btn-accent px-6 py-3"
          >
            {uploading
              ? "Uploading video…"
              : loading
                ? "Adding Video..."
                : "Add Video"}
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin/dashboard")}
            className="nm-btn px-6 py-3"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddVideo;

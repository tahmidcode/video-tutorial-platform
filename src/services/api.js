import axios from "axios";

const api = axios.create({
  // Same-origin "/api" works on Vercel, where the frontend and backend are
  // served from one domain. Locally, Vite proxies "/api" to the Express server.
  baseURL: import.meta.env.VITE_API_URL || "/api",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  // Support both user token and admin token
  const token =
    sessionStorage.getItem("userToken") ||
    sessionStorage.getItem("adminToken") ||
    localStorage.getItem("userToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// ── Branding & Profile ──
export const getBranding = () => api.get("/settings/branding");

export const updateBranding = (branding) =>
  api.put("/settings/branding", branding);

export const updateProfile = (profile) => api.patch("/auth/profile", profile);

// ── Videos & Categories ──
export const getPublicStats = () => api.get("/videos/stats");

export const getVideos = () => api.get("/videos");

export const getVideo = (id) => api.get(`/videos/${id}`);

export const getCategories = () => api.get("/categories");

// ── Authentication ──
export const registerUser = (userData) =>
  api.post("/auth/register", userData);

export const loginUser = (credentials) =>
  api.post("/auth/login", credentials);

export const loginAdmin = (credentials) =>
  api.post("/auth/login", credentials);

export const getMe = () => api.get("/auth/me");

// ── User Features ──
export const getSavedVideos = () => api.get("/user/saved-videos");

export const toggleSaveVideo = (videoId) =>
  api.post(`/user/saved-videos/${videoId}`);

// ── Admin Actions ──
export const addVideo = (video) => api.post("/videos", video);

export const uploadVideoFile = (file, onUploadProgress) => {
  const formData = new FormData();
  formData.append("video", file);

  return api.post("/upload/video", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress,
  });
};

// ── Admin: Learners & Course Access ──
export const getAdminUsers = (params) =>
  api.get("/user/admin/users", { params });

export const updateAdminUser = (id, data) =>
  api.put(`/user/admin/users/${id}`, data);

export const updateVideo = (id, video) =>
  api.put(`/videos/${id}`, video);

export const deleteVideo = (id) => api.delete(`/videos/${id}`);

export const getAdminVideos = (params) =>
  api.get("/videos/admin/list", { params });

export const getVideoStats = () =>
  api.get("/videos/admin/stats");

export const toggleFeatured = (id) =>
  api.patch(`/videos/${id}/featured`);

export const updateVideoStatus = (id, status) =>
  api.patch(`/videos/${id}/status`, { status });

export default api;

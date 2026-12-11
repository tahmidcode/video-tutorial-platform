import {
  BrowserRouter,
  Routes,
  Route,
  Outlet,
} from "react-router-dom";

import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider } from "./context/AuthContext";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Dashboard from "./pages/Dashboard";
import Library from "./pages/Library";
import Login from "./pages/Login";
import Register from "./pages/Register";
import SavedVideos from "./pages/SavedVideos";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import AddVideo from "./pages/AddVideo";
import ManageVideos from "./pages/ManageVideos";
import AdminUsers from "./pages/AdminUsers";

function Layout() {
  return (
    <div className="flex min-h-screen" style={{ backgroundColor: "var(--nm-bg)", color: "var(--nm-text)" }}>
      <Sidebar />

      <div className="min-w-0 flex-1">
        <Navbar />
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/library" element={<Library />} />
              <Route path="/saved" element={<SavedVideos />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/admin" element={<AdminLogin />} />

              <Route element={<ProtectedRoute />}>
                <Route
                  path="/admin/dashboard"
                  element={<AdminDashboard />}
                />
                <Route path="/admin/add-video" element={<AddVideo />} />
                <Route
                  path="/admin/manage-videos"
                  element={<ManageVideos />}
                />
                <Route path="/admin/users" element={<AdminUsers />} />
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

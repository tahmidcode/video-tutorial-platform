import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function AdminLogin() {
  const navigate = useNavigate();
  const { login, logout } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const authUser = await login({ email, password });
      if (authUser.role !== "admin") {
        logout();
        setError("This account does not have administrator access.");
        return;
      }
      navigate("/admin/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4">
      <form
        onSubmit={handleLogin}
        className="nm-raised-lg w-full max-w-md rounded-2xl p-8"
      >
        <div className="mb-6 text-center">
          <div className="nm-text-accent mb-4 text-4xl">
            <i className="bi bi-shield-lock" />
          </div>

          <h1 className="nm-text text-2xl font-bold">Admin Login</h1>
          <p className="nm-text-muted mt-2 text-sm">
            Sign in to manage your tutorials
          </p>
        </div>

        {error && (
          <div className="nm-notify-error mb-4 p-3 text-sm">
            <i className="bi bi-exclamation-circle mr-2" />
            {error}
          </div>
        )}

        <label className="nm-text-secondary mb-2 block text-sm">
          Email Address
        </label>

        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@example.com"
          required
          className="nm-input mb-5 w-full px-4 py-3"
        />

        <label className="nm-text-secondary mb-2 block text-sm">
          Password
        </label>

        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          required
          className="nm-input mb-6 w-full px-4 py-3"
        />

        <button
          type="submit"
          disabled={loading}
          className="nm-btn-accent w-full py-3 text-base"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </div>
  );
}

export default AdminLogin;

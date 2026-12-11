import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await login({ email, password });
      if (user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/library");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Invalid email or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[82vh] items-center justify-center px-4 py-8">
      <div className="nm-raised-lg w-full max-w-md rounded-2xl p-7 md:p-9">
        <div className="mb-7 text-center">
          <div className="nm-bg-accent-soft nm-text-accent mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl text-2xl">
            <i className="bi bi-person-fill" />
          </div>

          <h1 className="nm-text text-2xl font-bold">Welcome Back</h1>
          <p className="nm-text-muted mt-2 text-sm">
            Sign in to access your saved tutorials and continue learning
          </p>
        </div>

        {error && (
          <div className="nm-notify-error mb-5 flex items-center p-3 text-sm">
            <i className="bi bi-exclamation-circle mr-2 text-base shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="nm-text-secondary mb-2 block text-xs font-semibold uppercase tracking-wider">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="nm-input w-full px-4 py-3"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="nm-text-secondary block text-xs font-semibold uppercase tracking-wider">
                Password
              </label>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              className="nm-input w-full px-4 py-3"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="nm-btn-accent w-full py-3 text-sm tracking-wide"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="nm-divider mt-7 border-t pt-5 text-center text-sm">
          <p className="nm-text-secondary">
            Don't have an account yet?{" "}
            <Link to="/register" className="nm-text-accent font-semibold hover:underline">
              Create an account
            </Link>
          </p>

          <p className="nm-text-muted mt-3 text-xs">
            Admin access?{" "}
            <Link to="/admin" className="nm-text-secondary hover:underline">
              Sign in via Admin Portal
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;

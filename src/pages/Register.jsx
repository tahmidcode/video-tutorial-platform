import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useBranding } from "../context/BrandingContext";

function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { brand } = useBranding();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!formData.name.trim()) {
      return setError("Please enter your full name.");
    }

    if (formData.password.length < 6) {
      return setError("Password must be at least 6 characters long.");
    }

    if (formData.password !== formData.confirmPassword) {
      return setError("Passwords do not match. Please verify your password.");
    }

    setLoading(true);

    try {
      await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });

      setSuccessMsg(
        "Account created successfully! A personalized welcome email has been sent to your inbox."
      );

      // Short delay so user sees the welcome message before landing in library
      setTimeout(() => {
        navigate("/library");
      }, 1500);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Registration failed. Please check your information and try again."
      );
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[85vh] items-center justify-center px-4 py-8">
      <div className="nm-raised-lg w-full max-w-lg rounded-2xl p-7 md:p-9">
        <div className="mb-6 text-center">
          <div className="nm-bg-accent-soft nm-text-accent mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl text-2xl">
            <i className="bi bi-person-plus-fill" />
          </div>

          <h1 className="nm-text text-2xl font-bold">Create Your Account</h1>
          <p className="nm-text-muted mt-2 text-sm">
            Join {brand.appName} to bookmark tutorials and customize your
            learning experience
          </p>
        </div>

        {/* Email feature announcement pill */}
        <div className="nm-bg-accent-soft mb-6 flex items-start gap-3 rounded-xl p-3.5 text-xs">
          <i className="bi bi-envelope-check-fill nm-text-accent mt-0.5 text-base shrink-0" />
          <p className="nm-text-secondary leading-relaxed">
            <strong>Personalized Onboarding:</strong> Upon registration, you'll receive a custom welcome email detailing your account information and top tutorial recommendations.
          </p>
        </div>

        {error && (
          <div className="nm-notify-error mb-5 flex items-center p-3 text-sm">
            <i className="bi bi-exclamation-circle mr-2 text-base shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="nm-notify-success mb-5 flex items-center p-3 text-sm">
            <i className="bi bi-check-circle mr-2 text-base shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="nm-text-secondary mb-1.5 block text-xs font-semibold uppercase tracking-wider">
              Full Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Alex Johnson"
              required
              className="nm-input w-full px-4 py-3"
            />
          </div>

          <div>
            <label className="nm-text-secondary mb-1.5 block text-xs font-semibold uppercase tracking-wider">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
              className="nm-input w-full px-4 py-3"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="nm-text-secondary mb-1.5 block text-xs font-semibold uppercase tracking-wider">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Min 6 characters"
                required
                className="nm-input w-full px-4 py-3"
              />
            </div>

            <div>
              <label className="nm-text-secondary mb-1.5 block text-xs font-semibold uppercase tracking-wider">
                Confirm Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Repeat password"
                required
                className="nm-input w-full px-4 py-3"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="nm-btn-accent mt-2 w-full py-3.5 text-sm tracking-wide"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <i className="bi bi-arrow-repeat animate-spin" />
                Setting up your account...
              </span>
            ) : (
              "Complete Registration"
            )}
          </button>
        </form>

        <div className="nm-divider mt-6 border-t pt-5 text-center text-sm">
          <p className="nm-text-secondary">
            Already have an account?{" "}
            <Link to="/login" className="nm-text-accent font-semibold hover:underline">
              Sign In here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;

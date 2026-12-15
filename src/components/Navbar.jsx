import { useState, useRef, useEffect } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { useBranding } from "../context/BrandingContext";

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { brand } = useBranding();

  const [searchQuery, setSearchQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const pageTitle = {
    "/": "Dashboard",
    "/library": "Video Library",
    "/saved": "Saved Tutorials",
    "/login": "Sign In",
    "/register": "Create Account",
    "/admin": "Admin Portal",
    "/admin/dashboard": "Admin Dashboard",
    "/admin/add-video": "Add Video",
    "/admin/manage-videos": "Manage Videos",
    "/admin/branding": "White Label",
    "/profile": "My Profile",
  };
  const title = pageTitle[location.pathname] || brand.appName;

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      navigate(`/library?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate("/");
  };

  const avatarInitial = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  return (
    <header className="nm-navbar flex flex-wrap items-center justify-between gap-4 px-5 py-4 md:px-8 relative z-30">
      <div>
        <p className="nm-text-muted text-xs">Welcome to {brand.appName}</p>
        <h1 className="nm-text mt-1 text-xl font-bold">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        {/* Search bar */}
        <div className="nm-inset hidden items-center gap-2 px-4 py-2 sm:flex">
          <i className="bi bi-search nm-text-muted text-xs" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearchSubmit}
            placeholder="Search tutorials..."
            className="w-36 bg-transparent text-sm outline-none md:w-48 nm-text placeholder:text-xs"
            style={{ color: "var(--nm-text)" }}
          />
        </div>

        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="nm-toggle"
          aria-label="Toggle theme"
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          <i className={theme === "dark" ? "bi bi-sun-fill" : "bi bi-moon-fill"} />
        </button>

        {/* Auth section */}
        {isAuthenticated ? (
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="flex items-center gap-2 rounded-xl p-1 transition hover:opacity-90 cursor-pointer"
            >
              <div
                className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl font-bold text-white shadow-md text-sm"
                style={{ backgroundColor: "var(--nm-accent)" }}
              >
                {user.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  avatarInitial
                )}
              </div>
              <div className="hidden text-left md:block">
                <p className="nm-text text-xs font-semibold leading-none">{user.name}</p>
                <p className="nm-text-muted text-[10px] mt-0.5 capitalize">{user.role}</p>
              </div>
              <i className="bi bi-chevron-down nm-text-muted text-xs hidden md:block" />
            </button>

            {/* User Dropdown Menu */}
            {dropdownOpen && (
              <div className="nm-raised-lg absolute right-0 mt-2 w-52 rounded-2xl p-2 z-50">
                <div className="nm-divider border-b px-3 py-2.5">
                  <p className="nm-text text-sm font-semibold truncate">{user.name}</p>
                  <p className="nm-text-muted text-xs truncate">{user.email}</p>
                </div>

                <div className="py-1">
                  <Link
                    to="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs nm-text-secondary hover:nm-bg-accent-soft hover:nm-text-accent transition"
                  >
                    <i className="bi bi-person-fill" />
                    My Profile
                  </Link>

                  <Link
                    to="/saved"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs nm-text-secondary hover:nm-bg-accent-soft hover:nm-text-accent transition"
                  >
                    <i className="bi bi-bookmark-fill" />
                    Saved Tutorials
                  </Link>

                  {isAdmin && (
                    <>
                      <Link
                        to="/admin/dashboard"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs nm-text-secondary hover:nm-bg-accent-soft hover:nm-text-accent transition"
                      >
                        <i className="bi bi-shield-lock-fill" />
                        Admin Dashboard
                      </Link>
                      <Link
                        to="/admin/branding"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs nm-text-secondary hover:nm-bg-accent-soft hover:nm-text-accent transition"
                      >
                        <i className="bi bi-palette-fill" />
                        White Label Settings
                      </Link>
                    </>
                  )}
                </div>

                <div className="nm-divider border-t pt-1">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs nm-text-danger hover:nm-bg-danger-soft transition"
                  >
                    <i className="bi bi-box-arrow-right" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="nm-btn px-3.5 py-2 text-xs font-semibold"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="nm-btn-accent hidden sm:inline-flex px-3.5 py-2 text-xs font-semibold"
            >
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}

export default Navbar;

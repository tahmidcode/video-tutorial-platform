import { NavLink } from "react-router-dom";
import vidLearnLogo from "../assets/VidLearn.png";
import { useAuth } from "../context/AuthContext";

function Sidebar() {
  const { isAuthenticated, isAdmin } = useAuth();

  const navigation = [
    { name: "Dashboard", path: "/", icon: "bi-grid-1x2-fill" },
    { name: "Video Library", path: "/library", icon: "bi-collection-play-fill" },
    { name: "Saved Tutorials", path: "/saved", icon: "bi-bookmark-fill" },
  ];

  if (isAdmin) {
    navigation.push(
      { name: "Admin Dashboard", path: "/admin/dashboard", icon: "bi-speedometer2" },
      { name: "Manage Videos", path: "/admin/manage-videos", icon: "bi-camera-video-fill" },
      { name: "Learner Access", path: "/admin/users", icon: "bi-people-fill" }
    );
  } else if (!isAuthenticated) {
    navigation.push(
      { name: "Sign In", path: "/login", icon: "bi-person-circle" },
      { name: "Admin Portal", path: "/admin", icon: "bi-shield-lock-fill" }
    );
  }

  return (
    <aside className="nm-sidebar flex w-20 shrink-0 flex-col px-3 py-6 md:w-64 md:px-5">
      {/* Logo */}
      <div className="mb-10 flex items-center justify-center gap-3 md:justify-start">
        <div
          className="flex h-11 w-11 items-center justify-center rounded-xl text-xl font-bold text-white shadow-md"
          style={{ backgroundColor: "var(--nm-accent)" }}
        >
          <img src={vidLearnLogo} alt="VidLearn Logo" />
        </div>
        <span className="hidden text-lg font-bold tracking-wide md:block nm-text">
          Vid<span className="nm-text-accent">Learn</span>
        </span>
      </div>

      {/* Navigation */}
      <div>
        <p className="mb-3 hidden px-3 text-[11px] font-bold uppercase tracking-widest nm-text-muted md:block">
          Menu
        </p>
        <nav className="space-y-2">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              title={item.name}
              className={({ isActive }) =>
                `flex items-center justify-center gap-3 rounded-xl px-3 py-3 transition md:justify-start ${
                  isActive
                    ? "nm-btn-accent text-white"
                    : "nm-btn nm-text-secondary"
                }`
              }
            >
              <i className={`${item.icon} text-lg`} />
              <span className="hidden text-sm font-medium md:block">
                {item.name}
              </span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Bottom card */}
      <div className="mt-auto hidden nm-raised-sm rounded-2xl p-4 md:block">
        <div className="nm-bg-accent-soft mb-3 flex h-9 w-9 items-center justify-center rounded-lg nm-text-accent">
          <img src={vidLearnLogo} alt="VidLearn Logo" className="h-6 w-6" />
        </div>
        <h3 className="text-sm font-semibold nm-text">Keep Learning</h3>
        <p className="mt-1 text-xs leading-5 nm-text-muted">
          Explore tutorials and improve your skills every day.
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;

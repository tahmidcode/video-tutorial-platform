import { Link } from "react-router-dom";
import PerspectiveTunnelHero from "../components/ui/perspective-tunnel-hero";

const stats = [
  {
    title: "Total Tutorials",
    value: "—",
    icon: "bi-play-btn-fill",
    colorClass: "nm-text-accent",
    bgClass: "nm-bg-accent-soft",
  },
  {
    title: "Categories",
    value: "—",
    icon: "bi-grid-fill",
    colorClass: "nm-text-blue",
    bgClass: "nm-bg-blue-soft",
  },
  {
    title: "Total Views",
    value: "—",
    icon: "bi-eye-fill",
    colorClass: "nm-text-emerald",
    bgClass: "nm-bg-emerald-soft",
  },
];

function Dashboard() {
  return (
    <div className="space-y-8 p-6">
      {/* Hero: scoped to the dashboard; inherits the existing theme. */}
      <PerspectiveTunnelHero />

      {/* Statistics */}
      <section>
        <div className="mb-5">
          <h2 className="nm-text text-lg font-bold">Overview</h2>
          <p className="nm-text-muted mt-1 text-sm">
            Your platform at a glance
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {stats.map((stat) => (
            <div key={stat.title} className="nm-raised rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <p className="nm-text-secondary text-sm">{stat.title}</p>
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bgClass} ${stat.colorClass}`}
                >
                  <i className={`${stat.icon} text-lg`} />
                </div>
              </div>
              <h3 className="nm-text mt-5 text-3xl font-bold">{stat.value}</h3>
              <p className="nm-text-muted mt-2 text-xs">
                Connect your database to display live statistics
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Quick actions */}
      <section>
        <h2 className="nm-text mb-5 text-lg font-bold">Quick access</h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <Link
            to="/library"
            className="group nm-raised rounded-2xl p-6 transition hover:-translate-y-0.5"
          >
            <div className="nm-bg-accent-soft nm-text-accent mb-4 flex h-12 w-12 items-center justify-center rounded-xl">
              <i className="bi bi-collection-play-fill text-xl" />
            </div>
            <h3 className="nm-text font-semibold group-hover:nm-text-accent">
              Browse video library
            </h3>
            <p className="nm-text-muted mt-2 text-sm">
              Explore all available tutorials and learning materials.
            </p>
          </Link>

          <Link
            to="/admin"
            className="group nm-raised rounded-2xl p-6 transition hover:-translate-y-0.5"
          >
            <div className="nm-bg-blue-soft nm-text-blue mb-4 flex h-12 w-12 items-center justify-center rounded-xl">
              <i className="bi bi-shield-lock-fill text-xl" />
            </div>
            <h3 className="nm-text font-semibold">
              Admin panel
            </h3>
            <p className="nm-text-muted mt-2 text-sm">
              Access administrative tools to manage tutorials.
            </p>
          </Link>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;

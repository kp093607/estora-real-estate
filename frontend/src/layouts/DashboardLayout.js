import { NavLink, Outlet, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  LayoutDashboard,
  User,
  Bookmark,
  MessageSquare,
  History,
  Building2,
  PlusSquare,
  Image as ImageIcon,
  Users,
  Briefcase,
  MapPin,
  BarChart3,
  Settings,
  ArrowLeft,
} from "lucide-react";
import Header from "../components/navigation/Header";

const CUSTOMER_LINKS = [
  { to: "/dashboard", end: true, label: "Overview", Icon: LayoutDashboard },
  { to: "/dashboard/profile", label: "My Profile", Icon: User },
  { to: "/dashboard/saved", label: "Saved Properties", Icon: Bookmark },
  { to: "/dashboard/enquiries", label: "Enquiry History", Icon: MessageSquare },
  { to: "/dashboard/recently-viewed", label: "Recently Viewed", Icon: History },
];

const ADMIN_LINKS = [
  { to: "/admin", end: true, label: "Overview", Icon: LayoutDashboard },
  { to: "/admin/properties", label: "Manage Properties", Icon: Building2 },
  { to: "/admin/properties/new", label: "Add Property", Icon: PlusSquare },
  { to: "/admin/property-images", label: "Property Images", Icon: ImageIcon },
  { to: "/admin/customers", label: "Manage Customers", Icon: Users },
  { to: "/admin/agents", label: "Manage Agents", Icon: Briefcase },
  { to: "/admin/locations", label: "Manage Locations", Icon: MapPin },
  { to: "/admin/enquiries", label: "Manage Enquiries", Icon: MessageSquare },
  { to: "/admin/analytics", label: "Analytics", Icon: BarChart3 },
  { to: "/admin/settings", label: "Settings", Icon: Settings },
];

export default function DashboardLayout({ mode = "customer" }) {
  const user = useSelector((state) => state.auth.user);
  const links = mode === "admin" ? ADMIN_LINKS : CUSTOMER_LINKS;

  return (
    <div className="min-vh-100 d-flex flex-column">
      <a href="#workspace-main" className="estora-skip-link">
        Skip to workspace
      </a>
      <Header />
      <div className="estora-app-shell flex-grow-1">
        <aside className="estora-sidebar" aria-label={mode === "admin" ? "Admin navigation" : "Customer navigation"}>
          <div className="mb-4 pb-3" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
            <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
              {mode === "admin" ? "ESTORA Studio" : "Client Portal"}
            </div>
            <div className="font-display mt-1" style={{ fontSize: "1.35rem" }}>
              {user?.full_name || user?.username}
            </div>
          </div>

          <nav className="estora-sidebar-nav d-flex flex-column gap-1">
            {links.map(({ to, end, label, Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => `estora-sidebar-link ${isActive ? "active" : ""}`}
              >
                <Icon size={16} strokeWidth={1.6} aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="mt-4 pt-3" style={{ borderTop: "1px solid var(--border-hairline)" }}>
            <Link to="/properties" className="estora-sidebar-link">
              <ArrowLeft size={16} strokeWidth={1.6} aria-hidden="true" />
              <span>Browse Residences</span>
            </Link>
          </div>
        </aside>

        <main id="workspace-main" className="estora-workspace">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

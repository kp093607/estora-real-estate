import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Moon, Sun, User, X, ShieldCheck, LogOut } from "lucide-react";
import { toggleTheme } from "../../store/slices/uiSlice";
import { logoutUser } from "../../store/slices/authSlice";

export default function Header() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useSelector((state) => state.ui.theme);
  const user = useSelector((state) => state.auth.user);

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = location.pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  const handleLogout = async () => {
    navigate("/", { replace: true });
    await dispatch(logoutUser());
  };

  const navItems = [
    { to: "/properties", label: "Properties" },
    { to: "/locations", label: "Locations" },
    { to: "/agents", label: "Advisors" },
    { to: "/about", label: "About" },
    { to: "/contact", label: "Contact" },
  ];

  const isAdmin = user && (user.role === "admin" || user.is_staff);

  return (
    <>
      <header
        className={`estora-header d-flex align-items-center ${
          scrolled ? "is-scrolled" : ""
        } ${isHome ? "is-hero-overlay" : ""}`}
      >
        <div className="estora-container d-flex align-items-center justify-content-between gap-3">
          <Link to="/" className="estora-brand-mark" aria-label="ESTORA Home">
            ESTORA
          </Link>

          <nav className="d-none d-lg-flex align-items-center gap-4" aria-label="Primary navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `estora-nav-link ${isActive ? "active" : ""}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              onClick={() => dispatch(toggleTheme())}
              className="estora-btn estora-btn-sm estora-btn-outline estora-header-icon-btn"
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
              title={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
            >
              {theme === "light" ? (
                <Moon size={15} aria-hidden="true" />
              ) : (
                <Sun size={15} aria-hidden="true" />
              )}
              <span className="d-none d-sm-inline">
                {theme === "light" ? "Nocturne" : "Daylight"}
              </span>
            </button>

            <div className="d-none d-lg-flex align-items-center gap-2">
              {user ? (
                <>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="estora-btn estora-btn-sm estora-btn-bronze"
                    >
                      <ShieldCheck size={15} aria-hidden="true" />
                      Admin Studio
                    </Link>
                  )}
                  <Link
                    to="/dashboard"
                    className="estora-btn estora-btn-sm estora-btn-outline estora-header-icon-btn"
                  >
                    <User size={15} aria-hidden="true" />
                    {user.first_name || user.username}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="estora-btn estora-btn-sm estora-btn-ghost estora-header-icon-btn"
                    aria-label="Sign out"
                  >
                    <LogOut size={15} aria-hidden="true" />
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="estora-nav-link px-2"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    className="estora-btn estora-btn-sm estora-btn-bronze"
                  >
                    Join ESTORA
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="d-lg-none estora-btn estora-btn-sm estora-btn-outline estora-header-icon-btn"
              aria-label="Open navigation menu"
            >
              <Menu size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 1200,
              backgroundColor: "var(--bg-primary)",
              color: "var(--text-primary)",
              padding: "1.5rem",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              overscrollBehavior: "contain",
            }}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <div>
              <div className="d-flex align-items-center justify-content-between mb-5">
                <Link to="/" className="estora-brand-mark">
                  ESTORA
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="estora-btn estora-btn-sm estora-btn-outline"
                  aria-label="Close navigation menu"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>

              <div className="d-flex flex-column gap-3">
                {navItems.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="font-display py-2"
                    style={{
                      fontSize: "2rem",
                      borderBottom: "1px solid var(--border-hairline)",
                    }}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            <div className="d-flex flex-column gap-2 pt-4">
              {user ? (
                <>
                  {isAdmin && (
                    <Link to="/admin" className="estora-btn estora-btn-bronze w-100">
                      Admin Studio
                    </Link>
                  )}
                  <Link to="/dashboard" className="estora-btn estora-btn-primary w-100">
                    My Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="estora-btn estora-btn-outline w-100"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <div className="d-flex gap-2">
                  <Link to="/login" className="estora-btn estora-btn-outline flex-fill">
                    Sign in
                  </Link>
                  <Link to="/register" className="estora-btn estora-btn-primary flex-fill">
                    Create Account
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user, bootstrapped } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!bootstrapped) {
    return (
      <div className="estora-container py-5" style={{ paddingTop: "8rem" }}>
        <div className="estora-surface p-5 text-center" style={{ color: "var(--text-muted)" }}>
          Verifying session…
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  if (allowedRoles.length > 0) {
    const hasAccess = allowedRoles.includes(user.role) || user.is_superuser || user.is_staff;
    if (!hasAccess) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
}

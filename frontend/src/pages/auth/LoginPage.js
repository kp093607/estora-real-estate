import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { clearAuthError, loginUser } from "../../store/slices/authSlice";
import { fetchSavedProperties } from "../../store/slices/savedSlice";
import { ARCH_IMAGES } from "../../utils/media";

export default function LoginPage() {
  useDocumentTitle("Sign In", "Access your ESTORA shortlist, viewing history, and advisory portal.");

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error } = useSelector((state) => state.auth);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const redirectTo = location.state?.from || null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearAuthError());
    const res = await dispatch(loginUser({ identifier, password }));
    if (loginUser.fulfilled.match(res)) {
      dispatch(fetchSavedProperties());
      const user = res.payload;
      const isAdminUser = user?.role === "admin" || user?.is_staff;
      if (isAdminUser) {
        const target = redirectTo && !redirectTo.startsWith("/dashboard") ? redirectTo : "/admin";
        navigate(target, { replace: true });
      } else if (redirectTo && !redirectTo.startsWith("/admin")) {
        navigate(redirectTo, { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    }
  };

  return (
    <div style={{ paddingTop: "calc(var(--nav-height) + 3rem)", paddingBottom: "5rem" }}>
      <div className="estora-container">
        <div className="row g-5 align-items-center">
          <div className="col-lg-6 d-none d-lg-block">
            <div className="estora-media-frame" style={{ aspectRatio: "4 / 5", borderRadius: "var(--radius-sm)" }}>
              <img
                src={ARCH_IMAGES.storyThreshold}
                alt="Minimalist concrete and teak doorway"
              />
            </div>
          </div>

          <div className="col-lg-6">
            <div className="estora-surface p-4 p-md-5 mx-auto" style={{ maxWidth: 500 }}>
              <h1 className="mb-2" style={{ fontSize: "2.35rem" }}>
                Sign in to ESTORA
              </h1>
              <p className="mb-4" style={{ fontSize: "0.94rem" }}>
                Access your shortlisted residences, inspection log, and live enquiry status.
              </p>

              {error && (
                <div
                  className="p-3 mb-4"
                  role="alert"
                  style={{
                    borderRadius: "var(--radius-xs)",
                    backgroundColor: "var(--status-sold-bg)",
                    color: "var(--status-sold-fg)",
                    fontSize: "0.9rem",
                  }}
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
                <div>
                  <label htmlFor="login-identifier" className="estora-field-label">
                    Email or Username
                  </label>
                  <input
                    id="login-identifier"
                    name="identifier"
                    type="text"
                    required
                    autoComplete="username"
                    spellCheck={false}
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="name@domain.com…"
                    className="estora-input"
                  />
                </div>

                <div>
                  <label htmlFor="login-password" className="estora-field-label">
                    Password
                  </label>
                  <div className="position-relative">
                    <input
                      id="login-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password…"
                      className="estora-input pe-5"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="btn border-0 bg-transparent position-absolute top-50 end-0 translate-middle-y me-1"
                      style={{ color: "var(--text-muted)" }}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="estora-btn estora-btn-primary w-100 mt-2"
                >
                  {loading ? "Signing in…" : "Sign In"}
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </form>

              <p className="mt-4 mb-0 text-center" style={{ fontSize: "0.9rem" }}>
                New to ESTORA?{" "}
                <Link to="/register" style={{ color: "var(--accent-ink)", fontWeight: 500 }}>
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

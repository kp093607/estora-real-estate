import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { clearAuthError, registerUser } from "../../store/slices/authSlice";
import { ARCH_IMAGES } from "../../utils/media";

export default function RegisterPage() {
  useDocumentTitle("Create Account", "Register for an ESTORA client account to shortlist homes and track viewings.");

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    username: "",
    email: "",
    phone: "",
    city: "",
    password: "",
    password_confirm: "",
  });
  const [clientError, setClientError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setClientError("");
    dispatch(clearAuthError());

    if (form.password.length < 8) {
      setClientError("Password must contain at least 8 characters.");
      return;
    }
    if (form.password !== form.password_confirm) {
      setClientError("Password confirmation does not match.");
      return;
    }

    const res = await dispatch(registerUser(form));
    if (registerUser.fulfilled.match(res)) {
      navigate("/dashboard", { replace: true });
    }
  };

  const displayError = clientError || error;

  return (
    <div style={{ paddingTop: "calc(var(--nav-height) + 3rem)", paddingBottom: "5rem" }}>
      <div className="estora-container">
        <div className="row g-5 align-items-center">
          <div className="col-lg-5 d-none d-lg-block">
            <div className="estora-media-frame" style={{ aspectRatio: "4 / 5", borderRadius: "var(--radius-sm)" }}>
              <img
                src={ARCH_IMAGES.storyProportion}
                alt="Curved travertine staircase bathed in natural light"
              />
            </div>
          </div>

          <div className="col-lg-7">
            <div className="estora-surface p-4 p-md-5 mx-auto" style={{ maxWidth: 620 }}>
              <h1 className="mb-2" style={{ fontSize: "2.35rem" }}>
                Create Your ESTORA Account
              </h1>
              <p className="mb-4" style={{ fontSize: "0.94rem" }}>
                Save shortlisted residences, configure search preferences, and track advisor
                consultations.
              </p>

              {displayError && (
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
                  {displayError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="row g-3">
                <div className="col-sm-6">
                  <label htmlFor="reg-first" className="estora-field-label">
                    First Name
                  </label>
                  <input
                    id="reg-first"
                    name="first_name"
                    required
                    autoComplete="given-name"
                    value={form.first_name}
                    onChange={handleChange}
                    placeholder="Ananya…"
                    className="estora-input"
                  />
                </div>
                <div className="col-sm-6">
                  <label htmlFor="reg-last" className="estora-field-label">
                    Last Name
                  </label>
                  <input
                    id="reg-last"
                    name="last_name"
                    required
                    autoComplete="family-name"
                    value={form.last_name}
                    onChange={handleChange}
                    placeholder="Rao…"
                    className="estora-input"
                  />
                </div>

                <div className="col-sm-6">
                  <label htmlFor="reg-username" className="estora-field-label">
                    Username
                  </label>
                  <input
                    id="reg-username"
                    name="username"
                    required
                    autoComplete="username"
                    spellCheck={false}
                    value={form.username}
                    onChange={handleChange}
                    placeholder="ananya_rao…"
                    className="estora-input"
                  />
                </div>
                <div className="col-sm-6">
                  <label htmlFor="reg-email" className="estora-field-label">
                    Email Address
                  </label>
                  <input
                    id="reg-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    spellCheck={false}
                    value={form.email}
                    onChange={handleChange}
                    placeholder="name@domain.com…"
                    className="estora-input"
                  />
                </div>

                <div className="col-sm-6">
                  <label htmlFor="reg-phone" className="estora-field-label">
                    Phone Number
                  </label>
                  <input
                    id="reg-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+91 98400 00000…"
                    className="estora-input"
                  />
                </div>
                <div className="col-sm-6">
                  <label htmlFor="reg-city" className="estora-field-label">
                    Preferred City
                  </label>
                  <input
                    id="reg-city"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="Chennai, Bangalore…"
                    className="estora-input"
                  />
                </div>

                <div className="col-sm-6">
                  <label htmlFor="reg-pass" className="estora-field-label">
                    Password
                  </label>
                  <input
                    id="reg-pass"
                    name="password"
                    type="password"
                    required
                    autoComplete="new-password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Minimum 8 characters…"
                    className="estora-input"
                  />
                </div>
                <div className="col-sm-6">
                  <label htmlFor="reg-pass2" className="estora-field-label">
                    Confirm Password
                  </label>
                  <input
                    id="reg-pass2"
                    name="password_confirm"
                    type="password"
                    required
                    autoComplete="new-password"
                    value={form.password_confirm}
                    onChange={handleChange}
                    placeholder="Repeat password…"
                    className="estora-input"
                  />
                </div>

                <div className="col-12 pt-2">
                  <button type="submit" disabled={loading} className="estora-btn estora-btn-primary w-100">
                    {loading ? "Creating Account…" : "Create Account"}
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </form>

              <p className="mt-4 mb-0 text-center" style={{ fontSize: "0.9rem" }}>
                Already have an account?{" "}
                <Link to="/login" style={{ color: "var(--accent-ink)", fontWeight: 500 }}>
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

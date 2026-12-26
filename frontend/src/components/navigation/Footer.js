import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { enquiryService } from "../../services/estoraApi";
import { extractApiError } from "../../services/apiClient";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleDispatchSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      await enquiryService.create({
        full_name: email.split("@")[0] || "ESTORA Subscriber",
        email: email.trim(),
        enquiry_type: "newsletter",
        message: "Subscribed to ESTORA architectural dispatches.",
      });
      setStatusMsg("You are subscribed to ESTORA architectural releases.");
      setEmail("");
    } catch (err) {
      setErrorMsg(extractApiError(err, "Unable to subscribe right now."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer
      style={{
        backgroundColor: "var(--bg-subtle)",
        borderTop: "1px solid var(--border-hairline)",
        paddingTop: "clamp(3.5rem, 6vw, 5.5rem)",
        paddingBottom: "2.5rem",
      }}
    >
      <div className="estora-container">
        <div className="row g-5 pb-5" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
          <div className="col-lg-4">
            <div className="estora-brand-mark mb-3">ESTORA</div>
            <p className="mb-3" style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>
              Find Your Place Beyond Ordinary. Architectural real estate curated across Chennai,
              Coimbatore, Tiruppur, Bangalore, Hyderabad, Mumbai, and Dubai.
            </p>
            <p className="mb-0" style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>
              Sample properties shown during initial evaluation are clearly labeled as demonstration
              listings until verified.
            </p>
          </div>

          <div className="col-6 col-lg-2">
            <h3 className="h6 mb-3" style={{ fontFamily: "var(--font-body)", fontWeight: 600 }}>
              Explore
            </h3>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0" style={{ fontSize: "0.9rem" }}>
              <li><Link to="/properties" className="estora-nav-link">All Properties</Link></li>
              <li><Link to="/locations" className="estora-nav-link">Cities & Corridors</Link></li>
              <li><Link to="/agents" className="estora-nav-link">Property Advisors</Link></li>
              <li><Link to="/about" className="estora-nav-link">Our Craft</Link></li>
            </ul>
          </div>

          <div className="col-6 col-lg-2">
            <h3 className="h6 mb-3" style={{ fontFamily: "var(--font-body)", fontWeight: 600 }}>
              Client Studio
            </h3>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0" style={{ fontSize: "0.9rem" }}>
              <li><Link to="/dashboard" className="estora-nav-link">Dashboard</Link></li>
              <li><Link to="/dashboard/saved" className="estora-nav-link">Saved Shortlist</Link></li>
              <li><Link to="/dashboard/enquiries" className="estora-nav-link">Enquiries</Link></li>
              <li><Link to="/contact" className="estora-nav-link">Private Viewing</Link></li>
            </ul>
          </div>

          <div className="col-lg-4">
            <h3 className="h6 mb-2" style={{ fontFamily: "var(--font-body)", fontWeight: 600 }}>
              Architectural Dispatch
            </h3>
            <p className="mb-3" style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>
              Receive seasonal monographs when new estates enter private circulation.
            </p>
            <form onSubmit={handleDispatchSubmit} className="d-flex gap-2">
              <label htmlFor="footer-dispatch-email" className="visually-hidden">
                Email address for ESTORA architectural dispatch
              </label>
              <input
                id="footer-dispatch-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@domain.com…"
                className="estora-input"
              />
              <button
                type="submit"
                disabled={submitting}
                className="estora-btn estora-btn-primary"
              >
                {submitting ? "Sending…" : "Join"}
                <ArrowUpRight size={15} aria-hidden="true" />
              </button>
            </form>
            {statusMsg && (
              <p className="mt-2 mb-0" role="status" style={{ fontSize: "0.84rem", color: "var(--status-available-fg)" }}>
                {statusMsg}
              </p>
            )}
            {errorMsg && (
              <p className="mt-2 mb-0" role="alert" style={{ fontSize: "0.84rem", color: "var(--status-sold-fg)" }}>
                {errorMsg}
              </p>
            )}
          </div>
        </div>

        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 pt-4" style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
          <div>© {new Date().getFullYear()} ESTORA Architectural Realty. Chennai · Mumbai · Bangalore · Dubai.</div>
          <div className="d-flex flex-wrap gap-4">
            <a href="mailto:atelier@estora.in">atelier@estora.in</a>
            <span>+91 44 4812 9000</span>
            <Link to="/contact">Privacy & Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

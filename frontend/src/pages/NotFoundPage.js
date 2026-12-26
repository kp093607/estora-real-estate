import { Link } from "react-router-dom";
import useDocumentTitle from "../hooks/useDocumentTitle";

export default function NotFoundPage() {
  useDocumentTitle("Page Not Found");

  return (
    <div style={{ paddingTop: "calc(var(--nav-height) + 4rem)", paddingBottom: "6rem" }}>
      <div className="estora-container">
        <div className="estora-surface p-5 text-center mx-auto" style={{ maxWidth: 600 }}>
          <h1 style={{ fontSize: "clamp(2.5rem, 5vw, 4rem)" }}>404</h1>
          <p className="mx-auto mb-4">
            The residence or page you requested could not be located in the ESTORA archive.
          </p>
          <div className="d-flex justify-content-center gap-2">
            <Link to="/" className="estora-btn estora-btn-primary">
              Return Home
            </Link>
            <Link to="/properties" className="estora-btn estora-btn-outline">
              Explore Properties
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

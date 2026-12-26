import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import PropertyEditorialCard from "../../components/property/PropertyEditorialCard";

export default function FeaturedEditorialSection({ properties = [] }) {
  if (!properties.length) {
    return (
      <section className="estora-section">
        <div className="estora-container">
          <div className="estora-surface p-5 text-center" style={{ color: "var(--text-muted)" }}>
            Loading curated residences…
          </div>
        </div>
      </section>
    );
  }

  const lead = properties[0];
  const secondaryPair = properties.slice(1, 3);
  const lateralPair = properties.slice(3, 5);

  return (
    <section className="estora-section">
      <div className="estora-container">
        <div className="row align-items-end g-4 mb-5">
          <div className="col-lg-7">
            <h2 style={{ fontSize: "clamp(2.1rem, 4vw, 3.4rem)" }}>
              Featured Architectural Estates
            </h2>
          </div>
          <div className="col-lg-5 d-flex flex-column align-items-lg-end gap-2">
            <p className="mb-1 text-lg-end" style={{ fontSize: "0.95rem" }}>
              Selected residences distinguished by natural light, courtyard proportion, and enduring materiality.
            </p>
            <Link to="/properties" className="estora-btn estora-btn-outline estora-btn-sm">
              View All Residences
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Asymmetric Editorial Composition */}
        <div className="row g-5 align-items-start">
          {lead && (
            <div className="col-lg-7">
              <PropertyEditorialCard property={lead} aspectRatio="16 / 10" />
            </div>
          )}

          {secondaryPair[0] && (
            <div className="col-lg-5 pt-lg-5">
              <PropertyEditorialCard property={secondaryPair[0]} tall />
            </div>
          )}
        </div>

        {(secondaryPair[1] || lateralPair.length > 0) && (
          <div className="row g-5 mt-3 align-items-start">
            {secondaryPair[1] && (
              <div className="col-md-5 col-lg-4">
                <PropertyEditorialCard property={secondaryPair[1]} tall />
              </div>
            )}
            {lateralPair[0] && (
              <div className="col-md-7 col-lg-4 pt-lg-4">
                <PropertyEditorialCard property={lateralPair[0]} aspectRatio="4 / 3" />
              </div>
            )}
            {lateralPair[1] && (
              <div className="col-md-12 col-lg-4">
                <PropertyEditorialCard property={lateralPair[1]} aspectRatio="4 / 3" />
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin } from "lucide-react";
import { resolveMediaUrl, ARCH_IMAGES } from "../../utils/media";

export default function LocationsInteractiveSection({ locations = [] }) {
  const [activeSlug, setActiveSlug] = useState(locations[0]?.slug || "chennai");
  const activeLocation =
    locations.find((loc) => loc.slug === activeSlug) || locations[0];

  if (!locations.length) return null;

  return (
    <section
      className="estora-section"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderTop: "1px solid var(--border-hairline)",
        borderBottom: "1px solid var(--border-hairline)",
      }}
    >
      <div className="estora-container">
        <div className="row align-items-end g-4 mb-5">
          <div className="col-lg-7">
            <h2 style={{ fontSize: "clamp(2rem, 3.8vw, 3.25rem)" }}>
              Cities Shaped by Place
            </h2>
          </div>
          <div className="col-lg-5 text-lg-end">
            <Link to="/locations" className="estora-btn estora-btn-outline estora-btn-sm">
              Explore All Locations
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="row g-5 align-items-center">
          <div className="col-lg-6">
            <div className="d-flex flex-column">
              {locations.map((loc) => {
                const isSelected = activeLocation?.slug === loc.slug;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onMouseEnter={() => setActiveSlug(loc.slug)}
                    onFocus={() => setActiveSlug(loc.slug)}
                    onClick={() => setActiveSlug(loc.slug)}
                    className="text-start bg-transparent border-0 py-3 px-2"
                    style={{
                      borderBottom: "1px solid var(--border-hairline)",
                      cursor: "pointer",
                      transition: "padding-left 220ms var(--ease-out)",
                      paddingLeft: isSelected ? "0.85rem" : "0.25rem",
                    }}
                  >
                    <div className="d-flex align-items-baseline justify-content-between gap-3">
                      <div>
                        <span
                          className="font-display"
                          style={{
                            fontSize: "clamp(1.6rem, 2.6vw, 2.3rem)",
                            color: isSelected ? "var(--accent-ink)" : "var(--text-primary)",
                          }}
                        >
                          {loc.name}
                        </span>
                        <span
                          className="ms-2"
                          style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}
                        >
                          {loc.country}
                        </span>
                      </div>
                      <span
                        className="tabular-nums"
                        style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}
                      >
                        {loc.properties_count ?? 0} {loc.properties_count === 1 ? "listing" : "listings"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="col-lg-6">
            {activeLocation && (
              <div className="estora-surface overflow-hidden">
                <div
                  className="estora-media-frame"
                  style={{ aspectRatio: "16 / 10" }}
                >
                  <img
                    src={resolveMediaUrl(activeLocation.cover_image_url, ARCH_IMAGES.villaCourtyard)}
                    alt={`${activeLocation.name} architectural corridor`}
                    loading="lazy"
                  />
                </div>
                <div className="p-4">
                  <div className="d-flex align-items-center gap-2 mb-2" style={{ fontSize: "0.84rem", color: "var(--accent-ink)" }}>
                    <MapPin size={14} aria-hidden="true" />
                    <span>
                      {activeLocation.state ? `${activeLocation.state}, ` : ""}
                      {activeLocation.country}
                    </span>
                  </div>
                  <h3 className="mb-2" style={{ fontSize: "1.65rem" }}>
                    {activeLocation.tagline || activeLocation.name}
                  </h3>
                  <p className="mb-3" style={{ fontSize: "0.94rem" }}>
                    {activeLocation.description}
                  </p>
                  <Link
                    to={`/properties?location=${activeLocation.slug}`}
                    className="estora-btn estora-btn-primary estora-btn-sm"
                  >
                    View {activeLocation.name} Properties
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, BedDouble, Bath, Maximize2 } from "lucide-react";
import SavePropertyButton from "../common/SavePropertyButton";
import { formatArea, formatINR, formatStatusLabel, statusClassName } from "../../utils/formatters";
import { resolveMediaUrl } from "../../utils/media";

export default function PropertyEditorialCard({ property, aspectRatio = "4 / 3", tall = false }) {
  const [hovered, setHovered] = useState(false);

  const primaryImg = resolveMediaUrl(property.primary_image_url);
  const secondaryImg = resolveMediaUrl(property.secondary_image_url, primaryImg);

  return (
    <article
      className="estora-media-hover d-flex flex-column h-100"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        className="estora-media-frame position-relative mb-3"
        style={{
          aspectRatio: tall ? "4 / 5" : aspectRatio,
          borderRadius: "var(--radius-sm)",
        }}
        data-cursor="Explore"
      >
        <Link to={`/properties/${property.slug}`} className="d-block w-100 h-100">
          <img
            src={primaryImg}
            alt={property.title}
            loading="lazy"
            width="800"
            height="600"
            style={{
              opacity: hovered && secondaryImg !== primaryImg ? 0 : 1,
              transition: "opacity 450ms var(--ease-out), transform 700ms var(--ease-architectural)",
            }}
          />
          {secondaryImg !== primaryImg && (
            <img
              src={secondaryImg}
              alt={`${property.title} interior view`}
              loading="lazy"
              width="800"
              height="600"
              style={{
                position: "absolute",
                inset: 0,
                opacity: hovered ? 1 : 0,
                transition: "opacity 450ms var(--ease-out), transform 700ms var(--ease-architectural)",
              }}
            />
          )}
        </Link>

        <div
          style={{
            position: "absolute",
            top: 14,
            left: 14,
            right: 14,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            pointerEvents: "none",
          }}
        >
          <div className="d-flex flex-wrap gap-2">
            <span
              className={`estora-status-chip ${statusClassName(property.status)}`}
              style={{
                backgroundColor: "var(--bg-surface)",
                border: "1px solid var(--border-hairline)",
              }}
            >
              {formatStatusLabel(property.status)}
            </span>
            {property.is_demo_listing && !property.is_verified && (
              <span
                className="estora-status-chip"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  color: "var(--text-primary)",
                  border: "1px solid var(--border-hairline)",
                }}
              >
                Demo Listing
              </span>
            )}
          </div>

          <div style={{ pointerEvents: "auto" }}>
            <SavePropertyButton propertyId={property.id} propertyTitle={property.title} />
          </div>
        </div>
      </div>

      <div className="d-flex flex-column flex-grow-1 justify-content-between">
        <div>
          <div className="d-flex justify-content-between align-items-baseline gap-2 mb-1">
            <span style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
              {property.location_detail?.name}
              {property.neighborhood ? ` · ${property.neighborhood}` : ""}
            </span>
            <span style={{ fontSize: "0.82rem", color: "var(--accent-ink)", fontWeight: 500 }}>
              {property.listing_type === "rent" ? "Lease" : "For Sale"}
            </span>
          </div>

          <Link to={`/properties/${property.slug}`} className="d-block mb-2">
            <h3
              className="mb-1"
              style={{ fontSize: "clamp(1.3rem, 2vw, 1.65rem)", fontWeight: 500 }}
            >
              {property.title}
            </h3>
          </Link>
        </div>

        <div
          className="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-2 mt-2"
          style={{ borderTop: "1px solid var(--border-hairline)" }}
        >
          <div className="tabular-nums" style={{ fontSize: "1.05rem", fontWeight: 600 }}>
            {formatINR(property.price, { listingType: property.listing_type })}
          </div>

          <div
            className="d-flex align-items-center gap-3 tabular-nums"
            style={{ fontSize: "0.83rem", color: "var(--text-secondary)" }}
          >
            <span className="d-inline-flex align-items-center gap-1">
              <BedDouble size={14} aria-hidden="true" />
              {property.bedrooms}
            </span>
            <span className="d-inline-flex align-items-center gap-1">
              <Bath size={14} aria-hidden="true" />
              {property.bathrooms}
            </span>
            <span className="d-inline-flex align-items-center gap-1">
              <Maximize2 size={14} aria-hidden="true" />
              {formatArea(property.area_sqft)}
            </span>
            <Link
              to={`/properties/${property.slug}`}
              aria-label={`View ${property.title}`}
              style={{ color: "var(--accent-ink)" }}
            >
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

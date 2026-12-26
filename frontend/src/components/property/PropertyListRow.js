import { Link } from "react-router-dom";
import { ArrowUpRight, BedDouble, Bath, Maximize2 } from "lucide-react";
import SavePropertyButton from "../common/SavePropertyButton";
import { formatArea, formatINR, formatStatusLabel, statusClassName } from "../../utils/formatters";
import { resolveMediaUrl } from "../../utils/media";

export default function PropertyListRow({ property }) {
  return (
    <article className="estora-surface estora-media-hover p-3 p-md-4">
      <div className="row g-4 align-items-center">
        <div className="col-md-4">
          <Link to={`/properties/${property.slug}`} className="d-block">
            <div
              className="estora-media-frame"
              style={{ aspectRatio: "16 / 10", borderRadius: "var(--radius-xs)" }}
              data-cursor="Explore"
            >
              <img
                src={resolveMediaUrl(property.primary_image_url)}
                alt={property.title}
                loading="lazy"
                width="640"
                height="400"
              />
            </div>
          </Link>
        </div>

        <div className="col-md-5">
          <div className="d-flex flex-wrap gap-2 mb-2">
            <span className={`estora-status-chip ${statusClassName(property.status)}`}>
              {formatStatusLabel(property.status)}
            </span>
            <span className="estora-status-chip estora-status-neutral">
              {property.category_detail?.name}
            </span>
            {property.is_demo_listing && !property.is_verified && (
              <span className="estora-status-chip estora-status-neutral">Demo Listing</span>
            )}
          </div>

          <Link to={`/properties/${property.slug}`}>
            <h3 className="mb-1" style={{ fontSize: "1.55rem" }}>
              {property.title}
            </h3>
          </Link>
          <p className="mb-2" style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
            {property.neighborhood ? `${property.neighborhood}, ` : ""}
            {property.location_detail?.name}, {property.location_detail?.country}
          </p>
          {property.subtitle && (
            <p className="mb-0" style={{ fontSize: "0.92rem", color: "var(--text-secondary)" }}>
              {property.subtitle}
            </p>
          )}
        </div>

        <div className="col-md-3 d-flex flex-column align-items-md-end justify-content-between gap-3">
          <div className="text-md-end">
            <div className="tabular-nums" style={{ fontSize: "1.35rem", fontWeight: 600 }}>
              {formatINR(property.price, { listingType: property.listing_type })}
            </div>
            <div
              className="d-flex flex-wrap justify-content-md-end gap-3 mt-1 tabular-nums"
              style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}
            >
              <span className="d-inline-flex align-items-center gap-1">
                <BedDouble size={14} aria-hidden="true" />
                {property.bedrooms} Bed
              </span>
              <span className="d-inline-flex align-items-center gap-1">
                <Bath size={14} aria-hidden="true" />
                {property.bathrooms} Bath
              </span>
              <span className="d-inline-flex align-items-center gap-1">
                <Maximize2 size={14} aria-hidden="true" />
                {formatArea(property.area_sqft)}
              </span>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            <SavePropertyButton propertyId={property.id} propertyTitle={property.title} />
            <Link to={`/properties/${property.slug}`} className="estora-btn estora-btn-sm estora-btn-primary">
              Inspect
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

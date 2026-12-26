import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  BedDouble,
  Bath,
  Maximize2,
  MapPin,
  Share2,
  Compass,
  Calendar,
  Layers,
  Check,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { propertyService } from "../../services/estoraApi";
import { extractApiError } from "../../services/apiClient";
import { pushToast } from "../../store/slices/uiSlice";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import SavePropertyButton from "../../components/common/SavePropertyButton";
import AgentMonogram from "../../components/common/AgentMonogram";
import EnquiryForm from "../../components/forms/EnquiryForm";
import PropertyEditorialCard from "../../components/property/PropertyEditorialCard";
import {
  formatArea,
  formatExactINR,
  formatINR,
  formatStatusLabel,
  statusClassName,
} from "../../utils/formatters";
import { ARCH_IMAGES, resolveMediaUrl } from "../../utils/media";

export default function PropertyDetailsPage() {
  const { slug } = useParams();
  const dispatch = useDispatch();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useDocumentTitle(
    property ? property.title : "Residence Details",
    property?.subtitle || "ESTORA architectural property dossier"
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setActiveImageIdx(0);

    propertyService
      .detail(slug)
      .then((data) => {
        if (active) setProperty(data);
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, "Unable to load residence dossier."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: property?.title, url: shareUrl });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        dispatch(
          pushToast({
            type: "success",
            title: "Link copied",
            message: "Residence dossier URL copied to clipboard.",
          })
        );
      }
    } catch {
      // User dismissed share sheet
    }
  };

  if (loading) {
    return (
      <div className="estora-container" style={{ paddingTop: "8.5rem", paddingBottom: "5rem" }}>
        <div className="estora-surface p-5 text-center" style={{ color: "var(--text-muted)" }}>
          Loading architectural dossier…
        </div>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="estora-container" style={{ paddingTop: "8.5rem", paddingBottom: "5rem" }}>
        <div className="estora-surface p-5 text-center">
          <h1 className="h3 mb-2">Residence Not Found</h1>
          <p className="mx-auto mb-4">{error || "This residence may have moved off-market."}</p>
          <Link to="/properties" className="estora-btn estora-btn-primary">
            Return to Properties
          </Link>
        </div>
      </div>
    );
  }

  const gallery =
    property.images?.length > 0
      ? property.images.map((img) => ({
          url: resolveMediaUrl(img.image_url),
          alt: img.alt_text || property.title,
          caption: img.caption || "",
        }))
      : [{ url: ARCH_IMAGES.heroVilla, alt: property.title, caption: "" }];

  const activePhoto = gallery[activeImageIdx] || gallery[0];

  return (
    <div style={{ paddingTop: "calc(var(--nav-height) + 2rem)", paddingBottom: "5rem" }}>
      <div className="estora-container">
        {/* Top Breadcrumb & Actions */}
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
          <Link to="/properties" className="estora-btn estora-btn-ghost estora-btn-sm">
            <ArrowLeft size={15} aria-hidden="true" />
            All Residences
          </Link>

          <div className="d-flex flex-wrap align-items-center gap-2">
            <button type="button" onClick={handleShare} className="estora-btn estora-btn-outline estora-btn-sm">
              <Share2 size={15} aria-hidden="true" />
              Share
            </button>
            <SavePropertyButton
              propertyId={property.id}
              propertyTitle={property.title}
              variant="button"
            />
          </div>
        </div>

        {/* Title Header */}
        <div className="row g-4 align-items-end mb-4">
          <div className="col-lg-8">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
              <span className={`estora-status-chip ${statusClassName(property.status)}`}>
                {formatStatusLabel(property.status)}
              </span>
              <span className="estora-status-chip estora-status-neutral">
                {property.category_detail?.name}
              </span>
              <span className="estora-status-chip estora-status-neutral">
                {property.listing_type === "rent" ? "For Rent" : "For Sale"}
              </span>
              {property.is_demo_listing && !property.is_verified && (
                <span className="estora-status-chip estora-status-reserved">
                  Demonstration Listing
                </span>
              )}
            </div>

            <h1 style={{ fontSize: "clamp(2.3rem, 4.4vw, 3.9rem)" }}>{property.title}</h1>
            <div className="d-flex align-items-center gap-2 mt-2" style={{ color: "var(--text-secondary)" }}>
              <MapPin size={16} aria-hidden="true" />
              <span>
                {property.address_line ? `${property.address_line}, ` : ""}
                {property.neighborhood ? `${property.neighborhood}, ` : ""}
                {property.location_detail?.name}, {property.location_detail?.country}
              </span>
            </div>
          </div>

          <div className="col-lg-4 text-lg-end">
            <div className="tabular-nums font-display" style={{ fontSize: "clamp(1.9rem, 3vw, 2.75rem)", fontWeight: 600 }}>
              {formatINR(property.price, { listingType: property.listing_type })}
            </div>
            {property.listing_type === "sale" && (
              <div className="tabular-nums" style={{ fontSize: "0.86rem", color: "var(--text-muted)" }}>
                {formatExactINR(property.price)}
              </div>
            )}
          </div>
        </div>

        {/* Immersive Image Gallery */}
        <div className="mb-5">
          <div
            className="estora-media-frame position-relative mb-3"
            style={{
              height: "clamp(320px, 62vh, 640px)",
              borderRadius: "var(--radius-sm)",
            }}
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={activePhoto.url}
                src={activePhoto.url}
                alt={activePhoto.alt}
                initial={{ opacity: 0.4, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.4 }}
                transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </AnimatePresence>

            {gallery.length > 1 && (
              <div
                style={{
                  position: "absolute",
                  bottom: 16,
                  right: 16,
                  display: "flex",
                  gap: "0.45rem",
                }}
              >
                <button
                  type="button"
                  onClick={() => setActiveImageIdx((i) => (i - 1 + gallery.length) % gallery.length)}
                  className="estora-btn estora-btn-sm estora-btn-outline"
                  style={{ backgroundColor: "var(--bg-glass)", backdropFilter: "blur(10px)" }}
                  aria-label="Previous image"
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveImageIdx((i) => (i + 1) % gallery.length)}
                  className="estora-btn estora-btn-sm estora-btn-outline"
                  style={{ backgroundColor: "var(--bg-glass)", backdropFilter: "blur(10px)" }}
                  aria-label="Next image"
                >
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="d-flex gap-2 overflow-auto pb-1">
              {gallery.map((item, idx) => (
                <button
                  key={`${item.url}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className="p-0 border-0 bg-transparent"
                  style={{
                    width: 112,
                    height: 76,
                    flexShrink: 0,
                    borderRadius: "var(--radius-xs)",
                    overflow: "hidden",
                    outline: activeImageIdx === idx ? "2px solid var(--accent-ink)" : "1px solid var(--border-hairline)",
                    opacity: activeImageIdx === idx ? 1 : 0.65,
                    cursor: "pointer",
                  }}
                  aria-label={`Select gallery image ${idx + 1}`}
                >
                  <img
                    src={item.url}
                    alt={item.alt}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Specifications + Enquiry Grid */}
        <div className="row g-5">
          <div className="col-lg-7">
            {/* Key Specification Strip */}
            <div
              className="row g-3 p-4 mb-5 estora-surface tabular-nums"
              style={{ borderRadius: "var(--radius-sm)" }}
            >
              <div className="col-6 col-sm-3">
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Bedrooms</div>
                <div className="d-flex align-items-center gap-2 mt-1 fw-semibold">
                  <BedDouble size={16} aria-hidden="true" />
                  {property.bedrooms} Suites
                </div>
              </div>
              <div className="col-6 col-sm-3">
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Bathrooms</div>
                <div className="d-flex align-items-center gap-2 mt-1 fw-semibold">
                  <Bath size={16} aria-hidden="true" />
                  {property.bathrooms} Baths
                </div>
              </div>
              <div className="col-6 col-sm-3">
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Built Area</div>
                <div className="d-flex align-items-center gap-2 mt-1 fw-semibold">
                  <Maximize2 size={16} aria-hidden="true" />
                  {formatArea(property.area_sqft)}
                </div>
              </div>
              <div className="col-6 col-sm-3">
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Orientation</div>
                <div className="d-flex align-items-center gap-2 mt-1 fw-semibold">
                  <Compass size={16} aria-hidden="true" />
                  {property.facing || "East"}
                </div>
              </div>
            </div>

            {/* Description & Architectural Notes */}
            <section className="mb-5">
              <h2 className="mb-3" style={{ fontSize: "2rem" }}>
                Spatial Overview
              </h2>
              <p className="mb-4" style={{ fontSize: "1.02rem", lineHeight: 1.75 }}>
                {property.description}
              </p>

              {property.architectural_notes && (
                <div className="estora-surface p-4">
                  <h3 className="h5 mb-2">Materiality &amp; Structural Notes</h3>
                  <p className="mb-0" style={{ fontSize: "0.94rem" }}>
                    {property.architectural_notes}
                  </p>
                </div>
              )}

              <div className="row g-3 mt-3 tabular-nums" style={{ fontSize: "0.9rem" }}>
                {property.plot_area_sqft && (
                  <div className="col-sm-4">
                    <span style={{ color: "var(--text-muted)" }}>Plot Extent: </span>
                    <strong>{formatArea(property.plot_area_sqft)}</strong>
                  </div>
                )}
                {property.built_year && (
                  <div className="col-sm-4 d-flex align-items-center gap-1">
                    <Calendar size={14} aria-hidden="true" />
                    <span style={{ color: "var(--text-muted)" }}>Completed: </span>
                    <strong>{property.built_year}</strong>
                  </div>
                )}
                {property.furnishing && (
                  <div className="col-sm-4 d-flex align-items-center gap-1">
                    <Layers size={14} aria-hidden="true" />
                    <span style={{ color: "var(--text-muted)" }}>Finish: </span>
                    <strong className="text-capitalize">{property.furnishing.replace("_", " ")}</strong>
                  </div>
                )}
              </div>
            </section>

            {/* Amenities */}
            {property.amenities_detail?.length > 0 && (
              <section className="mb-5">
                <h2 className="mb-3" style={{ fontSize: "1.85rem" }}>
                  Curated Amenities
                </h2>
                <div className="row g-3">
                  {property.amenities_detail.map((am) => (
                    <div key={am.id} className="col-sm-6">
                      <div className="estora-surface px-3 py-2 d-flex align-items-center gap-2">
                        <Check size={15} style={{ color: "var(--accent-ink)" }} aria-hidden="true" />
                        <span>{am.name}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Floor Plan Study */}
            <section className="mb-5">
              <h2 className="mb-3" style={{ fontSize: "1.85rem" }}>
                Schematic Floor Plan
              </h2>
              <div className="estora-surface overflow-hidden">
                <img
                  src={resolveMediaUrl(property.floor_plan_image_url, ARCH_IMAGES.floorplanAtelier)}
                  alt={`${property.title} schematic floor plan`}
                  loading="lazy"
                  style={{ width: "100%", maxHeight: 460, objectFit: "cover" }}
                />
                {property.floor_plan_notes && (
                  <div className="p-3" style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                    {property.floor_plan_notes}
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Right Column: Agent Card + Enquiry Form */}
          <div className="col-lg-5">
            <div className="d-flex flex-column gap-4" style={{ position: "sticky", top: "calc(var(--nav-height) + 1.5rem)" }}>
              {property.agent_detail && (
                <div className="estora-surface p-4">
                  <div className="d-flex gap-3 align-items-center mb-3">
                    <div style={{ width: 78, flexShrink: 0 }}>
                      <AgentMonogram agent={property.agent_detail} height={86} />
                    </div>
                    <div>
                      <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                        Representing Advisor
                      </div>
                      <Link to={`/agents/${property.agent_detail.id}`}>
                        <h3 className="mb-0" style={{ fontSize: "1.45rem" }}>
                          {property.agent_detail.full_name}
                        </h3>
                      </Link>
                      <div style={{ fontSize: "0.86rem", color: "var(--accent-ink)" }}>
                        {property.agent_detail.title}
                      </div>
                    </div>
                  </div>
                  <div style={{ fontSize: "0.86rem", color: "var(--text-secondary)" }}>
                    {property.agent_detail.office_city} · {property.agent_detail.phone} ·{" "}
                    {property.agent_detail.email}
                  </div>
                </div>
              )}

              <EnquiryForm
                propertyId={property.id}
                assignedAgentId={property.agent}
                heading={`Enquire about ${property.title}`}
                submitLabel="Request Dossier & Viewing"
              />
            </div>
          </div>
        </div>

        {/* Similar Properties */}
        {property.similar_properties?.length > 0 && (
          <section className="mt-5 pt-5" style={{ borderTop: "1px solid var(--border-hairline)" }}>
            <h2 className="mb-4" style={{ fontSize: "clamp(1.8rem, 3vw, 2.5rem)" }}>
              Comparable Residences
            </h2>
            <div className="row g-4">
              {property.similar_properties.map((sim) => (
                <div key={sim.id} className="col-md-4">
                  <PropertyEditorialCard property={sim} aspectRatio="4 / 3" />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

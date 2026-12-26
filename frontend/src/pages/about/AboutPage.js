import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { ArrowUpRight } from "lucide-react";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import Villa3DShowcaseSection from "../home/Villa3DShowcaseSection";
import { ARCH_IMAGES } from "../../utils/media";

export default function AboutPage() {
  useDocumentTitle("About ESTORA", "Editorial architecture, residential stewardship, and cross-border property advisory.");

  const locations = useSelector((state) => state.properties.locations);
  const categories = useSelector((state) => state.properties.categories);

  return (
    <div style={{ paddingTop: "calc(var(--nav-height) + 3rem)", paddingBottom: "5rem" }}>
      <div className="estora-container">
        <div className="row g-5 align-items-end pb-5 mb-5" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
          <div className="col-lg-8">
            <h1 style={{ fontSize: "clamp(2.6rem, 5vw, 4.4rem)" }}>
              Architecture Evaluated with the Care It Was Built With
            </h1>
          </div>
          <div className="col-lg-4">
            <p className="mb-0" style={{ fontSize: "1.02rem" }}>
              ESTORA connects discerning homeowners and investors with residential architecture across
              India and Dubai—presenting verified plans, material narratives, and direct advisory
              access.
            </p>
          </div>
        </div>

        <div className="row g-5 align-items-center mb-5">
          <div className="col-lg-7">
            <div className="estora-media-frame" style={{ aspectRatio: "16 / 10", borderRadius: "var(--radius-sm)" }}>
              <img src={ARCH_IMAGES.heroVilla} alt="ESTORA flagship cantilevered coastal pavilion" />
            </div>
          </div>
          <div className="col-lg-5">
            <h2 className="mb-3" style={{ fontSize: "2.25rem" }}>
              Why We Exist
            </h2>
            <p className="mb-3">
              Conventional real estate portals reduce thoughtfully crafted residences to cramped
              thumbnails and aggressive pop-ups. We built ESTORA to honor spatial stillness—giving
              proportion, climate orientation, and verified documentation room to breathe.
            </p>
            <p className="mb-4">
              Every listing in our live platform distinguishes clearly between unverified
              demonstration records and administrator-verified mandates, preserving trust from initial
              search through site inspection.
            </p>
            <div className="row g-3 pt-3" style={{ borderTop: "1px solid var(--border-hairline)" }}>
              <div className="col-6">
                <div className="font-display tabular-nums" style={{ fontSize: "2.35rem" }}>
                  {locations.length || 7}
                </div>
                <div style={{ fontSize: "0.86rem", color: "var(--text-muted)" }}>
                  Active Cities &amp; Corridors
                </div>
              </div>
              <div className="col-6">
                <div className="font-display tabular-nums" style={{ fontSize: "2.35rem" }}>
                  {categories.length || 6}
                </div>
                <div style={{ fontSize: "0.86rem", color: "var(--text-muted)" }}>
                  Curated Collections
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Villa3DShowcaseSection />

      <div className="estora-container mt-4">
        <div className="estora-surface p-4 p-md-5 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-4">
          <div>
            <h2 className="mb-1" style={{ fontSize: "2rem" }}>
              Explore Live Portfolio or Speak with an Advisor
            </h2>
            <p className="mb-0">
              Browse available estates or arrange a confidential architectural consultation.
            </p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <Link to="/properties" className="estora-btn estora-btn-primary">
              Explore Properties
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
            <Link to="/contact" className="estora-btn estora-btn-outline">
              Contact ESTORA
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

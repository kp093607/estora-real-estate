import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { fetchFeaturedProperties } from "../../store/slices/propertiesSlice";
import HeroSection from "./HeroSection";
import DiscoveryBar from "./DiscoveryBar";
import FeaturedEditorialSection from "./FeaturedEditorialSection";
import ArchitectureStoryPinned from "./ArchitectureStoryPinned";
import Villa3DShowcaseSection from "./Villa3DShowcaseSection";
import LocationsInteractiveSection from "./LocationsInteractiveSection";
import HorizontalCollectionsGallery from "./HorizontalCollectionsGallery";
import AgentMonogram from "../../components/common/AgentMonogram";
import EnquiryForm from "../../components/forms/EnquiryForm";
import { ARCH_IMAGES } from "../../utils/media";

const PLATFORM_PILLARS = [
  {
    title: "Complete Architectural Dossiers",
    detail:
      "Every residence includes spatial dimensions, orientation facing, schematic floor plan studies, material notes, and curated photography rather than vague marketing blurbs.",
  },
  {
    title: "Direct Principal Representation",
    detail:
      "Enquiries route straight to dedicated city advisors across Chennai, Coimbatore, Tiruppur, Bangalore, Hyderabad, Mumbai, and Dubai.",
  },
  {
    title: "Precision Market Discovery",
    detail:
      "Shareable multi-attribute filtering across acquisition or lease, Indian Rupee price thresholds, bedrooms, bathrooms, area, and availability status.",
  },
  {
    title: "Shortlist & Viewing Continuity",
    detail:
      "Registered members track shortlisted properties, inspection history, and live advisor enquiry status from a unified studio.",
  },
];

export default function HomePage() {
  useDocumentTitle(
    "ESTORA — Find Your Place Beyond Ordinary.",
    "Architectural luxury homes, villas, and penthouses curated across Chennai, Coimbatore, Tiruppur, Bangalore, Hyderabad, Mumbai, and Dubai."
  );

  const dispatch = useDispatch();
  const { featured, locations, categories, agents } = useSelector(
    (state) => state.properties
  );

  useEffect(() => {
    dispatch(fetchFeaturedProperties());
  }, [dispatch]);

  return (
    <>
      {/* Section 1: Cinematic Hero */}
      <HeroSection />

      {/* Section 2: Property Discovery */}
      <DiscoveryBar />

      {/* Section 3: Featured Properties */}
      <FeaturedEditorialSection properties={featured} />

      {/* Section 4: Architecture Story (Pinned Scroll) + Interactive 3D Villa */}
      <ArchitectureStoryPinned />
      <Villa3DShowcaseSection />

      {/* Section 5: Explore Locations */}
      <LocationsInteractiveSection locations={locations} />

      {/* Section 6: Property Collections (Horizontal Scroll Gallery) */}
      <HorizontalCollectionsGallery categories={categories} />

      {/* Section 7: Why ESTORA */}
      <section
        className="estora-section"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderTop: "1px solid var(--border-hairline)",
          borderBottom: "1px solid var(--border-hairline)",
        }}
      >
        <div className="estora-container">
          <div className="row g-5 align-items-start">
            <div className="col-lg-5">
              <h2 className="mb-3" style={{ fontSize: "clamp(2.1rem, 3.8vw, 3.2rem)" }}>
                Built Around Architectural Clarity
              </h2>
              <p className="mb-4" style={{ fontSize: "0.98rem" }}>
                Acquiring a singular home demands transparency in proportion, paperwork, and
                representation. ESTORA replaces noisy brokerage directories with disciplined
                architectural curation.
              </p>
              <Link to="/about" className="estora-btn estora-btn-outline estora-btn-sm">
                Read Our Methodology
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <div className="col-lg-7">
              <div className="d-flex flex-column">
                {PLATFORM_PILLARS.map((item) => (
                  <div
                    key={item.title}
                    className="py-4"
                    style={{ borderTop: "1px solid var(--border-hairline)" }}
                  >
                    <h3 className="mb-2" style={{ fontSize: "1.45rem" }}>
                      {item.title}
                    </h3>
                    <p className="mb-0" style={{ fontSize: "0.95rem" }}>
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 8: Agent Showcase */}
      {agents.length > 0 && (
        <section className="estora-section">
          <div className="estora-container">
            <div className="row align-items-end g-4 mb-5">
              <div className="col-lg-7">
                <h2 style={{ fontSize: "clamp(2rem, 3.6vw, 3.1rem)" }}>
                  Principal Property Advisors
                </h2>
              </div>
              <div className="col-lg-5 text-lg-end">
                <Link to="/agents" className="estora-btn estora-btn-outline estora-btn-sm">
                  Meet All Advisors
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="row g-4">
              {agents.slice(0, 4).map((agent, idx) => (
                <div key={agent.id} className="col-md-6 col-lg-3" style={{ paddingTop: idx % 2 === 1 ? "1.25rem" : 0 }}>
                  <Link to={`/agents/${agent.id}`} className="d-block h-100">
                    <div className="mb-3">
                      <AgentMonogram agent={agent} height={260} />
                    </div>
                    <h3 className="mb-1" style={{ fontSize: "1.4rem" }}>
                      {agent.full_name}
                    </h3>
                    <div style={{ fontSize: "0.86rem", color: "var(--accent-ink)", fontWeight: 500 }}>
                      {agent.title}
                    </div>
                    <p className="mt-1 mb-0" style={{ fontSize: "0.86rem", color: "var(--text-muted)" }}>
                      {agent.office_city} · {agent.specialization}
                    </p>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 9: Brand Story */}
      <section
        className="estora-section"
        style={{
          backgroundColor: "var(--bg-subtle)",
          borderTop: "1px solid var(--border-hairline)",
          borderBottom: "1px solid var(--border-hairline)",
        }}
      >
        <div className="estora-container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-6">
              <div className="row g-3">
                <div className="col-7">
                  <div
                    className="estora-media-frame"
                    style={{ aspectRatio: "4 / 5", borderRadius: "var(--radius-sm)" }}
                  >
                    <img
                      src={ARCH_IMAGES.communityEstates}
                      alt="Terraced stone residential enclave"
                      loading="lazy"
                    />
                  </div>
                </div>
                <div className="col-5 pt-5">
                  <div
                    className="estora-media-frame"
                    style={{ aspectRatio: "4 / 3", borderRadius: "var(--radius-sm)" }}
                  >
                    <img
                      src={ARCH_IMAGES.floorplanAtelier}
                      alt="Architectural elevation and floor plan drawing"
                      loading="lazy"
                    />
                  </div>
                  <p className="mt-3 mb-0" style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
                    Spatial evaluation begins with natural ventilation, solar orientation, and
                    enduring structural craft.
                  </p>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <h2 className="mb-3" style={{ fontSize: "clamp(2.1rem, 3.8vw, 3.25rem)" }}>
                Beyond Square Footage
              </h2>
              <p className="mb-3" style={{ fontSize: "1.02rem", lineHeight: 1.75 }}>
                A meaningful residence is measured in daylight angles across stone floors, acoustic
                serenity inside urban neighborhoods, and proportions that welcome decades of family
                life.
              </p>
              <p className="mb-4" style={{ fontSize: "0.98rem" }}>
                From Boat Club pavilions in Chennai and Race Course courtyard houses in Coimbatore
                to sea-facing Worli penthouses and Palm Crescent villas, ESTORA curates homes that
                hold lasting architectural merit.
              </p>
              <Link to="/about" className="estora-btn estora-btn-primary">
                Explore the ESTORA Story
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 10: Enquiry CTA */}
      <section className="estora-section">
        <div className="estora-container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-5">
              <h2 className="mb-3" style={{ fontSize: "clamp(2.1rem, 3.8vw, 3.15rem)" }}>
                Begin a Private Conversation
              </h2>
              <p className="mb-4">
                Whether evaluating a coastal courtyard villa, seeking corporate lease residences, or
                commissioning representation for an architectural estate, our advisors respond
                personally.
              </p>
              <div
                className="estora-media-frame"
                style={{ aspectRatio: "16 / 10", borderRadius: "var(--radius-sm)" }}
              >
                <img
                  src={ARCH_IMAGES.colonnadeWater}
                  alt="Sunlit limestone colonnade and reflecting water court"
                  loading="lazy"
                />
              </div>
            </div>

            <div className="col-lg-7">
              <EnquiryForm heading="Schedule a Viewing or Advisory Call" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

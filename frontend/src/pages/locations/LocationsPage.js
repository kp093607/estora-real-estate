import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowUpRight, MapPin } from "lucide-react";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { locationService, propertyService } from "../../services/estoraApi";
import PropertyEditorialCard from "../../components/property/PropertyEditorialCard";
import { ARCH_IMAGES, resolveMediaUrl } from "../../utils/media";

export default function LocationsPage() {
  const { slug } = useParams();
  const [locations, setLocations] = useState([]);
  const [selectedLoc, setSelectedLoc] = useState(null);
  const [locProperties, setLocProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useDocumentTitle("Explore Locations", "Explore ESTORA architectural enclaves across Chennai, Coimbatore, Tiruppur, Bangalore, Hyderabad, Mumbai, and Dubai.");

  useEffect(() => {
    let active = true;
    setLoading(true);
    locationService
      .list()
      .then((data) => {
        if (!active) return;
        setLocations(data);
        if (slug) {
          const match = data.find((l) => l.slug === slug) || data[0];
          setSelectedLoc(match || null);
        } else {
          setSelectedLoc(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!selectedLoc) {
      setLocProperties([]);
      return;
    }
    propertyService
      .list({ location: selectedLoc.slug, page_size: 6 })
      .then((res) => setLocProperties(res.results || []));
  }, [selectedLoc]);

  return (
    <div style={{ paddingTop: "calc(var(--nav-height) + 3rem)", paddingBottom: "5rem" }}>
      <div className="estora-container">
        <div className="pb-4 mb-5" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
          <h1 style={{ fontSize: "clamp(2.4rem, 4.5vw, 3.8rem)" }}>
            Cities &amp; Architectural Corridors
          </h1>
          <p className="mt-2 mb-0">
            Seven primary residential geographies spanning coastal southern India, Deccan ridges,
            the Arabian Sea skyline, and international waterfronts.
          </p>
        </div>

        {loading ? (
          <div className="estora-surface p-5 text-center" style={{ color: "var(--text-muted)" }}>
            Loading curated cities…
          </div>
        ) : (
          <div className="d-flex flex-column gap-5">
            {locations.map((loc, idx) => (
              <article
                key={loc.id}
                className="row g-4 align-items-center pb-5"
                style={{ borderBottom: "1px solid var(--border-hairline)" }}
              >
                <div className={`col-lg-6 ${idx % 2 === 1 ? "order-lg-2" : ""}`}>
                  <div
                    className="estora-media-frame"
                    style={{ aspectRatio: "16 / 10", borderRadius: "var(--radius-sm)" }}
                  >
                    <img
                      src={resolveMediaUrl(loc.cover_image_url, ARCH_IMAGES.villaCourtyard)}
                      alt={`${loc.name}, ${loc.country}`}
                      loading="lazy"
                    />
                  </div>
                </div>

                <div className={`col-lg-6 ${idx % 2 === 1 ? "order-lg-1" : ""}`}>
                  <div className="d-flex align-items-center gap-2 mb-2" style={{ fontSize: "0.86rem", color: "var(--accent-ink)" }}>
                    <MapPin size={14} aria-hidden="true" />
                    <span>
                      {loc.state ? `${loc.state}, ` : ""}
                      {loc.country}
                    </span>
                  </div>
                  <h2 style={{ fontSize: "clamp(2rem, 3.2vw, 2.75rem)" }}>{loc.name}</h2>
                  <p className="mt-2 mb-3" style={{ fontSize: "1.02rem" }}>
                    {loc.description}
                  </p>
                  {loc.architectural_character && (
                    <div className="estora-surface p-3 mb-4" style={{ fontSize: "0.9rem" }}>
                      <strong>Architectural Vernacular: </strong>
                      {loc.architectural_character}
                    </div>
                  )}
                  <div className="d-flex flex-wrap align-items-center gap-3">
                    <Link
                      to={`/properties?location=${loc.slug}`}
                      className="estora-btn estora-btn-primary estora-btn-sm"
                    >
                      Explore {loc.properties_count ?? 0} Residences
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </Link>
                    <Link
                      to={`/locations/${loc.slug}`}
                      className="estora-btn estora-btn-outline estora-btn-sm"
                    >
                      Inspect Market Study
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {selectedLoc && locProperties.length > 0 && (
          <section className="mt-5 pt-4">
            <h2 className="mb-4" style={{ fontSize: "2.2rem" }}>
              Residences in {selectedLoc.name}
            </h2>
            <div className="row g-4">
              {locProperties.map((prop) => (
                <div key={prop.id} className="col-md-4">
                  <PropertyEditorialCard property={prop} aspectRatio="4 / 3" />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const ArchitecturalVilla3D = lazy(() =>
  import("../../components/motion/ArchitecturalVilla3D")
);

export default function Villa3DShowcaseSection() {
  const theme = useSelector((state) => state.ui.theme);
  const sectionRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0.5);

  useEffect(() => {
    const onScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const total = window.innerHeight + rect.height;
      const prog = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / total));
      setScrollProgress(prog);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section ref={sectionRef} className="estora-section">
      <div className="estora-container">
        <div className="row g-5 align-items-center">
          <div className="col-lg-5">
            <h2 className="mb-3" style={{ fontSize: "clamp(2rem, 3.6vw, 3rem)" }}>
              Interactive Spatial Study
            </h2>
            <p className="mb-4" style={{ fontSize: "1rem", lineHeight: 1.7 }}>
              Inspect how ESTORA residences organize massing, overhang shade, teak sun screens,
              and water reflection before stepping onto a site. Orbit the cantilever pavilion in
              real time or switch camera vantage points below.
            </p>

            <div className="d-flex flex-column gap-3 mb-4 pb-4" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
              <div className="d-flex justify-content-between">
                <span style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Structural Cantilever</span>
                <span className="tabular-nums" style={{ fontWeight: 500 }}>4.2 m Overhang</span>
              </div>
              <div className="d-flex justify-content-between">
                <span style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Primary Envelope</span>
                <span style={{ fontWeight: 500 }}>Honed Travertine &amp; Teak</span>
              </div>
              <div className="d-flex justify-content-between">
                <span style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Thermal Orientation</span>
                <span style={{ fontWeight: 500 }}>Cross-Ventilated Water Court</span>
              </div>
            </div>

            <Link to="/properties?category=luxury-villas" className="estora-btn estora-btn-outline">
              Explore Luxury Villas
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="col-lg-7">
            <Suspense
              fallback={
                <div
                  className="estora-surface d-flex align-items-center justify-content-center"
                  style={{ height: 480, color: "var(--text-muted)" }}
                >
                  Preparing interactive 3D architecture…
                </div>
              }
            >
              <ArchitecturalVilla3D
                isDark={theme === "dark"}
                scrollProgress={scrollProgress}
              />
            </Suspense>
          </div>
        </div>
      </div>
    </section>
  );
}

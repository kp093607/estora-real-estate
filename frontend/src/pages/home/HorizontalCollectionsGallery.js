import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import useReducedMotionPref from "../../hooks/useReducedMotionPref";
import { resolveMediaUrl, ARCH_IMAGES } from "../../utils/media";

gsap.registerPlugin(ScrollTrigger);

const FRAME_STYLES = [
  { aspect: "16 / 11", offset: "0px" },
  { aspect: "4 / 5", offset: "24px" },
  { aspect: "16 / 10", offset: "-12px" },
  { aspect: "5 / 4", offset: "18px" },
  { aspect: "4 / 5", offset: "0px" },
  { aspect: "16 / 11", offset: "20px" },
];

export default function HorizontalCollectionsGallery({ categories = [] }) {
  const wrapperRef = useRef(null);
  const trackRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const reducedMotion = useReducedMotionPref();

  useEffect(() => {
    if (reducedMotion || !wrapperRef.current || !trackRef.current || !categories.length) {
      return undefined;
    }

    const mm = gsap.matchMedia();
    mm.add("(min-width: 992px)", () => {
      const track = trackRef.current;
      const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth + 140);

      gsap.to(track, {
        x: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: wrapperRef.current,
          start: "top top",
          end: () => `+=${Math.max(900, getDistance() * 1.15)}`,
          pin: true,
          scrub: 0.75,
          invalidateOnRefresh: true,
          onUpdate: (self) => setProgress(self.progress),
        },
      });
    });

    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(raf);
      mm.revert();
    };
  }, [categories.length, reducedMotion]);

  return (
    <div className="estora-pin-host">
      <section
        ref={wrapperRef}
        className="estora-hgallery-section estora-section"
      >
      <div className="estora-container mb-4 mb-lg-5">
        <div className="row align-items-end g-4">
          <div className="col-lg-7">
            <h2 style={{ fontSize: "clamp(2.1rem, 3.8vw, 3.3rem)" }}>
              Property Collections
            </h2>
          </div>
          <div className="col-lg-5 d-flex flex-column align-items-lg-end gap-2">
            <p className="mb-0 text-lg-end" style={{ fontSize: "0.94rem" }}>
              Distinct architectural typologies curated for coastal sanctuaries, sky living, and private estates.
            </p>
            <div
              className="d-none d-lg-block"
              style={{
                width: 180,
                height: 2,
                backgroundColor: "var(--border-hairline)",
                position: "relative",
              }}
              aria-hidden="true"
            >
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  backgroundColor: "var(--accent)",
                  transformOrigin: "left center",
                  transform: `scaleX(${Math.max(0.12, progress)})`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="estora-container">
        <div ref={trackRef} className="estora-hgallery-track align-items-start">
          {categories.map((cat, idx) => {
            const frame = FRAME_STYLES[idx % FRAME_STYLES.length];
            return (
              <article
                key={cat.id}
                className="estora-hgallery-card estora-media-hover"
                style={{ paddingTop: frame.offset }}
              >
                <Link
                  to={`/properties?category=${cat.slug}`}
                  className="d-block"
                  data-cursor="Explore"
                >
                  <div
                    className="estora-media-frame mb-3"
                    style={{
                      aspectRatio: frame.aspect,
                      borderRadius: "var(--radius-sm)",
                    }}
                  >
                    <img
                      src={resolveMediaUrl(cat.cover_image_url, ARCH_IMAGES.heroVilla)}
                      alt={cat.name}
                      loading="lazy"
                    />
                  </div>
                  <div className="d-flex align-items-baseline justify-content-between gap-2">
                    <h3 style={{ fontSize: "1.65rem" }}>{cat.name}</h3>
                    <span
                      className="tabular-nums d-inline-flex align-items-center gap-1"
                      style={{ fontSize: "0.86rem", color: "var(--accent-ink)", fontWeight: 500 }}
                    >
                      {cat.properties_count ?? 0} available
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </span>
                  </div>
                  <p className="mt-1 mb-0" style={{ fontSize: "0.9rem" }}>
                    {cat.tagline || cat.description}
                  </p>
                </Link>
              </article>
            );
          })}
        </div>
      </div>
      </section>
    </div>
  );
}

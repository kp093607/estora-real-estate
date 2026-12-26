import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import useReducedMotionPref from "../../hooks/useReducedMotionPref";
import { ARCH_IMAGES } from "../../utils/media";

gsap.registerPlugin(ScrollTrigger);

const STORY_CHAPTERS = [
  {
    title: "Threshold & Light",
    body: "Great residential architecture begins long before a doorway opens—in the deliberate compression of shade before sunlit limestone unfolds into a calm garden court.",
    detail: "Monolithic concrete & oiled Burma teak pivot portal",
    image: ARCH_IMAGES.storyThreshold,
  },
  {
    title: "Monolithic Proportion",
    body: "Rooms breathe when vertical volume is sculpted with restraint. Zenithal daylight traces helical travertine treads across quiet plaster vaults from morning through dusk.",
    detail: "Curved stone stair illuminated by overhead oculus",
    image: ARCH_IMAGES.storyProportion,
  },
  {
    title: "Material Permanence",
    body: "Every residence in the ESTORA archive privileges surfaces that gather character over decades: hand-dressed limestone, warm oak joinery, and weathered bronze.",
    detail: "Board-formed concrete meeting warm timber craftsmanship",
    image: ARCH_IMAGES.storyMaterial,
  },
];

export default function ArchitectureStoryPinned() {
  const sectionRef = useRef(null);
  const frameRefs = useRef([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const reducedMotion = useReducedMotionPref();

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return undefined;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 992px)", () => {
      const total = STORY_CHAPTERS.length;

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "+=220%",
        pin: true,
        scrub: 0.6,
        onUpdate: (self) => {
          const next = Math.min(total - 1, Math.floor(self.progress * total));
          setActiveIndex((prev) => (prev === next ? prev : next));

          frameRefs.current.forEach((el, idx) => {
            if (!el) return;
            const segStart = idx / total;
            const segProgress = gsap.utils.clamp(0, 1, (self.progress - segStart) * total);
            const img = el.querySelector("img");
            if (idx === 0) {
              el.style.clipPath = "inset(0% 0% 0% 0%)";
            } else {
              const insetTop = Math.max(0, 100 - segProgress * 125);
              el.style.clipPath = `inset(${insetTop}% 0% 0% 0%)`;
            }
            if (img) {
              img.style.transform = `scale(${1.08 - segProgress * 0.08})`;
            }
          });
        },
      });
    });

    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <div className="estora-pin-host">
      <section
        id="architecture-story"
        ref={sectionRef}
        style={{
          backgroundColor: "var(--bg-subtle)",
          borderTop: "1px solid var(--border-hairline)",
          borderBottom: "1px solid var(--border-hairline)",
        }}
      >
      {/* Desktop Pinned Editorial Narrative */}
      <div className="d-none d-lg-flex align-items-center min-vh-100 py-5">
        <div className="estora-container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-5">
              <div className="mb-4" style={{ fontSize: "0.85rem", color: "var(--accent-ink)", fontWeight: 500 }}>
                Architectural Philosophy
              </div>
              <h2
                className="mb-4"
                style={{ fontSize: "clamp(2.3rem, 3.8vw, 3.4rem)" }}
              >
                {STORY_CHAPTERS[activeIndex].title}
              </h2>
              <p className="mb-4" style={{ fontSize: "1.06rem", lineHeight: 1.7 }}>
                {STORY_CHAPTERS[activeIndex].body}
              </p>

              <div
                className="pt-3 mb-4"
                style={{
                  borderTop: "1px solid var(--border-hairline)",
                  fontSize: "0.88rem",
                  color: "var(--text-muted)",
                }}
              >
                {STORY_CHAPTERS[activeIndex].detail}
              </div>

              <div className="d-flex gap-2" role="tablist" aria-label="Architectural chapters">
                {STORY_CHAPTERS.map((chap, idx) => (
                  <button
                    key={chap.title}
                    type="button"
                    role="tab"
                    aria-selected={activeIndex === idx}
                    onClick={() => setActiveIndex(idx)}
                    className={`estora-btn estora-btn-sm ${
                      activeIndex === idx ? "estora-btn-primary" : "estora-btn-outline"
                    }`}
                  >
                    {chap.title.split(" ")[0]}
                  </button>
                ))}
              </div>
            </div>

            <div className="col-lg-7">
              <div
                className="position-relative overflow-hidden"
                style={{
                  height: "min(76vh, 660px)",
                  borderRadius: "var(--radius-sm)",
                  backgroundColor: "var(--bg-stone)",
                }}
              >
                {STORY_CHAPTERS.map((chap, idx) => (
                  <div
                    key={chap.title}
                    ref={(el) => {
                      frameRefs.current[idx] = el;
                    }}
                    style={{
                      position: "absolute",
                      inset: 0,
                      zIndex: idx + 1,
                      clipPath: idx === 0 ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)",
                      transition: reducedMotion ? "none" : "clip-path 120ms linear",
                    }}
                  >
                    <img
                      src={chap.image}
                      alt={chap.detail}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Stacked Sequence */}
      <div className="d-lg-none py-5">
        <div className="estora-container d-flex flex-column gap-5">
          {STORY_CHAPTERS.map((chap) => (
            <article key={chap.title} className="row g-4 align-items-center">
              <div className="col-md-6">
                <div
                  className="estora-media-frame"
                  style={{ aspectRatio: "4 / 5", borderRadius: "var(--radius-sm)" }}
                >
                  <img src={chap.image} alt={chap.detail} loading="lazy" />
                </div>
              </div>
              <div className="col-md-6">
                <h2 className="mb-3" style={{ fontSize: "2rem" }}>
                  {chap.title}
                </h2>
                <p className="mb-2">{chap.body}</p>
                <div style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
                  {chap.detail}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
      </section>
    </div>
  );
}

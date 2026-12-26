import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import MagneticButton from "../../components/motion/MagneticButton";
import useReducedMotionPref from "../../hooks/useReducedMotionPref";
import { ARCH_IMAGES } from "../../utils/media";

gsap.registerPlugin(ScrollTrigger);

export default function HeroSection() {
  const heroRef = useRef(null);
  const mediaWrapRef = useRef(null);
  const mediaImgRef = useRef(null);
  const line1Ref = useRef(null);
  const line2Ref = useRef(null);
  const subRef = useRef(null);
  const ctaRef = useRef(null);
  const cueRef = useRef(null);
  const reducedMotion = useReducedMotionPref();

  useEffect(() => {
    if (reducedMotion || !heroRef.current) return undefined;

    const ctx = gsap.context(() => {
      const introTl = gsap.timeline({ delay: 0.15 });

      introTl
        .fromTo(
          mediaWrapRef.current,
          { clipPath: "inset(6% 6% 6% 6% round 8px)" },
          { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 1.25, ease: "power4.inOut" }
        )
        .fromTo(
          mediaImgRef.current,
          { scale: 1.12 },
          { scale: 1.02, duration: 1.5, ease: "power3.out" },
          0
        )
        .fromTo(
          [line1Ref.current, line2Ref.current],
          { yPercent: 105, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.12,
            ease: "power3.out",
          },
          0.25
        )
        .fromTo(
          [subRef.current, ctaRef.current],
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.1,
            ease: "power3.out",
          },
          0.55
        )
        .fromTo(
          cueRef.current,
          { opacity: 0, y: -8 },
          { opacity: 0.85, y: 0, duration: 0.6, ease: "power2.out" },
          0.8
        );

      // Scroll-driven parallax and architectural settle
      gsap.to(mediaImgRef.current, {
        yPercent: 14,
        scale: 1.09,
        ease: "none",
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, heroRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const scrollToDiscovery = () => {
    const target = document.getElementById("property-discovery");
    if (target) {
      target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
    }
  };

  return (
    <section
      ref={heroRef}
      style={{
        position: "relative",
        minHeight: "100svh",
        display: "flex",
        alignItems: "flex-end",
        paddingTop: "calc(var(--nav-height) + 2rem)",
        paddingBottom: "clamp(3rem, 7vh, 5.5rem)",
        overflow: "hidden",
        backgroundColor: "#191A18",
        color: "#FDFBF7",
      }}
    >
      {/* Full-bleed Architectural Villa Canvas */}
      <div
        ref={mediaWrapRef}
        style={{
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          zIndex: 1,
        }}
      >
        <img
          ref={mediaImgRef}
          src={ARCH_IMAGES.heroVilla}
          alt="Cantilevered travertine and Burma teak coastal villa at golden hour"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "62% center",
            willChange: "transform",
          }}
        />
        {/* Calibrated atmospheric scrim keeping villa warm light intact while guaranteeing legibility */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(105deg, rgba(25,26,24,0.82) 0%, rgba(25,26,24,0.46) 48%, rgba(25,26,24,0.18) 100%), linear-gradient(180deg, rgba(25,26,24,0.38) 0%, rgba(25,26,24,0) 35%, rgba(25,26,24,0.68) 100%)",
          }}
        />
      </div>

      {/* Editorial Foreground Content */}
      <div className="estora-container position-relative" style={{ zIndex: 2 }}>
        <div className="row align-items-end g-4">
          <div className="col-lg-8">
            <h1
              className="display-hero mb-4"
              style={{
                fontSize: "clamp(2.85rem, 6.2vw, 5.5rem)",
                color: "#FDFBF7",
                fontWeight: 500,
                lineHeight: 1.02,
              }}
            >
              <span style={{ display: "block", overflow: "hidden" }}>
                <span ref={line1Ref} style={{ display: "block" }}>
                  Find Your Place
                </span>
              </span>
              <span style={{ display: "block", overflow: "hidden" }}>
                <span ref={line2Ref} style={{ display: "block" }}>
                  Beyond Ordinary.
                </span>
              </span>
            </h1>

            <p
              ref={subRef}
              className="mb-4"
              style={{
                fontSize: "clamp(1.05rem, 1.4vw, 1.28rem)",
                color: "#D8CBB8",
                maxWidth: "46ch",
              }}
            >
              Exceptional homes. Extraordinary living. Architectural residences curated across
              India&apos;s discerning cities and Dubai.
            </p>

            <div ref={ctaRef} className="d-flex flex-wrap align-items-center gap-3">
              <MagneticButton>
                <Link
                  to="/properties"
                  className="estora-btn estora-btn-bronze"
                  style={{
                    backgroundColor: "#B89D76",
                    borderColor: "#B89D76",
                    color: "#191A18",
                  }}
                >
                  Explore Properties
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </MagneticButton>

              <MagneticButton>
                <a
                  href="#architecture-story"
                  className="estora-btn estora-btn-outline"
                  style={{
                    borderColor: "rgba(253, 251, 247, 0.4)",
                    color: "#FDFBF7",
                  }}
                >
                  Discover Our World
                </a>
              </MagneticButton>
            </div>
          </div>

          <div className="col-lg-4 d-none d-lg-flex justify-content-end">
            <button
              ref={cueRef}
              type="button"
              onClick={scrollToDiscovery}
              className="estora-btn-ghost d-inline-flex align-items-center gap-2"
              style={{ color: "#D8CBB8", fontSize: "0.86rem" }}
              aria-label="Scroll to property discovery"
            >
              <span>Scroll to discover</span>
              <ArrowDown size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

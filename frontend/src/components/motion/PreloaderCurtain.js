import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import gsap from "gsap";
import { markPreloaderDone } from "../../store/slices/uiSlice";
import useReducedMotionPref from "../../hooks/useReducedMotionPref";

export default function PreloaderCurtain() {
  const dispatch = useDispatch();
  const preloaderDone = useSelector((state) => state.ui.preloaderDone);
  const reducedMotion = useReducedMotionPref();
  const curtainRef = useRef(null);
  const markRef = useRef(null);
  const ruleRef = useRef(null);

  useEffect(() => {
    if (preloaderDone) return undefined;

    if (reducedMotion || sessionStorage.getItem("estora_intro_played")) {
      dispatch(markPreloaderDone());
      return undefined;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          sessionStorage.setItem("estora_intro_played", "1");
          dispatch(markPreloaderDone());
        },
      });

      tl.fromTo(
        markRef.current,
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.45, ease: "power3.out" }
      )
        .fromTo(
          ruleRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.42, ease: "power3.inOut" },
          "-=0.22"
        )
        .to(curtainRef.current, {
          clipPath: "inset(0 0 100% 0)",
          duration: 0.7,
          ease: "power4.inOut",
          delay: 0.14,
        });
    }, curtainRef);

    return () => ctx.revert();
  }, [dispatch, preloaderDone, reducedMotion]);

  if (preloaderDone) return null;

  return (
    <div
      ref={curtainRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 2500,
        backgroundColor: "#191A18",
        color: "#FDFBF7",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "1rem",
        clipPath: "inset(0 0 0% 0)",
      }}
    >
      <div
        ref={markRef}
        className="font-display"
        style={{
          fontSize: "clamp(1.75rem, 3.2vw, 2.5rem)",
          letterSpacing: "0.26em",
          fontWeight: 500,
          color: "#FDFBF7",
        }}
      >
        ESTORA
      </div>
      <div
        ref={ruleRef}
        style={{
          width: "120px",
          height: "1px",
          backgroundColor: "#A58A64",
          transformOrigin: "left center",
        }}
      />
    </div>
  );
}

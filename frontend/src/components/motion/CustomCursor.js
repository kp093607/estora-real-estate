import { useEffect, useRef, useState } from "react";
import useReducedMotionPref from "../../hooks/useReducedMotionPref";

export default function CustomCursor() {
  const reducedMotion = useReducedMotionPref();
  const cursorRef = useRef(null);
  const [label, setLabel] = useState("");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reducedMotion || typeof window === "undefined") return undefined;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer) return undefined;

    let mouseX = -100;
    let mouseY = -100;
    let posX = -100;
    let posY = -100;
    let rafId = null;

    const onMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      setVisible(true);

      const target = e.target?.closest?.("[data-cursor]");
      const nextLabel = target ? target.getAttribute("data-cursor") || "" : "";
      setLabel((prev) => (prev === nextLabel ? prev : nextLabel));
    };

    const onLeave = () => {
      setVisible(false);
      setLabel("");
    };

    const loop = () => {
      posX += (mouseX - posX) * 0.22;
      posY += (mouseY - posY) * 0.22;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${posX}px, ${posY}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    rafId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  if (reducedMotion || !visible || !label) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="estora-custom-cursor"
      style={{
        width: label.length > 5 ? 74 : 58,
        height: label.length > 5 ? 74 : 58,
        opacity: visible ? 1 : 0,
      }}
    >
      <span>{label}</span>
    </div>
  );
}

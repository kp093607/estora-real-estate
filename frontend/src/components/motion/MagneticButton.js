import { useRef } from "react";
import useReducedMotionPref from "../../hooks/useReducedMotionPref";

export default function MagneticButton({ children, className = "", strength = 0.22, ...rest }) {
  const ref = useRef(null);
  const reducedMotion = useReducedMotionPref();

  const handleMouseMove = (e) => {
    if (reducedMotion || !ref.current) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - rect.left - rect.width / 2) * strength;
    const dy = (e.clientY - rect.top - rect.height / 2) * strength;
    ref.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleMouseLeave = () => {
    if (ref.current) {
      ref.current.style.transform = "translate3d(0, 0, 0)";
    }
  };

  return (
    <span
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={className}
      style={{
        display: "inline-block",
        transition: "transform 280ms cubic-bezier(0.23, 1, 0.32, 1)",
      }}
      {...rest}
    >
      {children}
    </span>
  );
}

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import { X } from "lucide-react";
import { dismissToast } from "../../store/slices/uiSlice";

function ToastItem({ toast, onDismiss }) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 4200);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 18, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.96 }}
      transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
      role="status"
      aria-live="polite"
      className="estora-surface p-3 d-flex align-items-start justify-content-between gap-3"
      style={{
        minWidth: 280,
        maxWidth: 380,
        boxShadow: "var(--shadow-elevated)",
      }}
    >
      <div>
        {toast.title && (
          <div style={{ fontWeight: 500, fontSize: "0.9rem", color: "var(--text-primary)" }}>
            {toast.title}
          </div>
        )}
        {toast.message && (
          <div style={{ fontSize: "0.84rem", color: "var(--text-secondary)", marginTop: 2 }}>
            {toast.message}
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        className="estora-btn-ghost p-1"
        aria-label="Dismiss notification"
      >
        <X size={15} aria-hidden="true" />
      </button>
    </motion.div>
  );
}

export default function ToastViewport() {
  const dispatch = useDispatch();
  const toasts = useSelector((state) => state.ui.toasts);

  return (
    <div
      style={{
        position: "fixed",
        bottom: 24,
        right: 24,
        zIndex: 2200,
        display: "flex",
        flexDirection: "column",
        gap: "0.65rem",
      }}
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <ToastItem
            key={toast.id}
            toast={toast}
            onDismiss={(id) => dispatch(dismissToast(id))}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

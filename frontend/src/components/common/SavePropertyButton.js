import { Bookmark } from "lucide-react";
import { motion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { toggleSavedProperty } from "../../store/slices/savedSlice";
import { pushToast } from "../../store/slices/uiSlice";

export default function SavePropertyButton({ propertyId, propertyTitle = "this residence", variant = "icon" }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((state) => state.auth.user);
  const savedIds = useSelector((state) => state.saved.savedIds);
  const isSaved = savedIds.includes(propertyId);

  const handleToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      dispatch(
        pushToast({
          type: "info",
          title: "Sign in to shortlist",
          message: "Create or sign into your ESTORA account to save properties.",
        })
      );
      navigate("/login", { state: { from: location.pathname + location.search } });
      return;
    }

    const res = await dispatch(
      toggleSavedProperty({ propertyId, isCurrentlySaved: isSaved })
    );
    if (toggleSavedProperty.fulfilled.match(res)) {
      dispatch(
        pushToast({
          type: "success",
          title: res.payload.saved ? "Residence shortlisted" : "Removed from shortlist",
          message: propertyTitle,
        })
      );
    }
  };

  if (variant === "button") {
    return (
      <motion.button
        type="button"
        whileTap={{ scale: 0.96 }}
        onClick={handleToggle}
        className={`estora-btn ${isSaved ? "estora-btn-bronze" : "estora-btn-outline"}`}
        aria-pressed={isSaved}
      >
        <Bookmark size={16} fill={isSaved ? "currentColor" : "none"} aria-hidden="true" />
        {isSaved ? "Saved in Shortlist" : "Save Residence"}
      </motion.button>
    );
  }

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.92 }}
      onClick={handleToggle}
      aria-label={isSaved ? `Remove ${propertyTitle} from saved` : `Save ${propertyTitle}`}
      aria-pressed={isSaved}
      className="estora-btn-ghost d-inline-flex align-items-center justify-content-center"
      style={{
        width: 38,
        height: 38,
        padding: 0,
        borderRadius: "var(--radius-xs)",
        border: "1px solid var(--border-hairline)",
        backgroundColor: isSaved ? "var(--accent-ink)" : "var(--bg-glass)",
        color: isSaved ? "var(--accent-contrast)" : "var(--text-primary)",
        backdropFilter: "blur(10px)",
      }}
    >
      <Bookmark size={16} fill={isSaved ? "currentColor" : "none"} aria-hidden="true" />
    </motion.button>
  );
}

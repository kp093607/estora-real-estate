import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { fetchSavedProperties } from "../../store/slices/savedSlice";
import PropertyEditorialCard from "../../components/property/PropertyEditorialCard";

export default function SavedPropertiesPage() {
  useDocumentTitle("Saved Properties", "Your shortlisted ESTORA homes.");
  const dispatch = useDispatch();
  const { items, loading } = useSelector((state) => state.saved);

  useEffect(() => {
    dispatch(fetchSavedProperties());
  }, [dispatch]);

  return (
    <div>
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 pb-4 mb-4" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
        <div>
          <h1 style={{ fontSize: "clamp(2rem, 3.2vw, 2.75rem)" }}>Saved Properties</h1>
          <p className="mb-0 mt-1" style={{ fontSize: "0.94rem" }}>
            {items.length} shortlisted {items.length === 1 ? "residence" : "residences"}
          </p>
        </div>
        <Link to="/properties" className="estora-btn estora-btn-outline estora-btn-sm">
          Browse More
        </Link>
      </div>

      {loading ? (
        <div className="estora-surface p-5 text-center">Loading saved shortlist…</div>
      ) : items.length === 0 ? (
        <div className="estora-surface p-5 text-center">
          <h2 className="h4 mb-2">Your Shortlist Is Empty</h2>
          <p className="mx-auto mb-4">
            Save architectural residences while browsing to compare floor plans, locations, and
            pricing.
          </p>
          <Link to="/properties" className="estora-btn estora-btn-primary">
            Explore Properties
          </Link>
        </div>
      ) : (
        <div className="row g-4">
          {items.map((item) => (
            <div key={item.id} className="col-md-6 col-xl-4">
              <PropertyEditorialCard property={item.property_detail} aspectRatio="4 / 3" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

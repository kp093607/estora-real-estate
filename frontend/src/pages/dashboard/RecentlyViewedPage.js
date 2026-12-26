import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Trash2 } from "lucide-react";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { recentlyViewedService } from "../../services/estoraApi";
import PropertyEditorialCard from "../../components/property/PropertyEditorialCard";
import { formatDate } from "../../utils/formatters";

export default function RecentlyViewedPage() {
  useDocumentTitle("Recently Viewed", "Residences you recently inspected on ESTORA.");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    recentlyViewedService
      .list()
      .then((res) => setItems(res || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleRemove = async (id) => {
    await recentlyViewedService.remove(id);
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div>
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 pb-4 mb-4" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
        <div>
          <h1 style={{ fontSize: "clamp(2rem, 3.2vw, 2.75rem)" }}>Recently Viewed Properties</h1>
          <p className="mb-0 mt-1" style={{ fontSize: "0.94rem" }}>
            Automatically recorded whenever you open a property dossier.
          </p>
        </div>
        <Link to="/properties" className="estora-btn estora-btn-outline estora-btn-sm">
          Explore More
        </Link>
      </div>

      {loading ? (
        <div className="estora-surface p-5 text-center">Loading viewing history…</div>
      ) : items.length === 0 ? (
        <div className="estora-surface p-5 text-center">
          <h2 className="h4 mb-2">No Viewing History Yet</h2>
          <p className="mx-auto mb-4">Open any property dossier and it will appear here automatically.</p>
          <Link to="/properties" className="estora-btn estora-btn-primary">
            Explore Properties
          </Link>
        </div>
      ) : (
        <div className="row g-4">
          {items.map((item) => (
            <div key={item.id} className="col-md-6 col-xl-4">
              <div className="d-flex justify-content-between align-items-center mb-2" style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
                <span>Viewed {formatDate(item.viewed_at)}</span>
                <button
                  type="button"
                  onClick={() => handleRemove(item.id)}
                  className="estora-btn-ghost p-1"
                  aria-label={`Remove ${item.property_detail.title} from recently viewed`}
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>
              <PropertyEditorialCard property={item.property_detail} aspectRatio="4 / 3" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

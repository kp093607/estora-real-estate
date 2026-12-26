import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Edit3, Image as ImageIcon, Plus, Star, Trash2 } from "lucide-react";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { propertyService } from "../../services/estoraApi";
import { extractApiError } from "../../services/apiClient";
import { pushToast } from "../../store/slices/uiSlice";
import { formatArea, formatINR, formatStatusLabel, statusClassName } from "../../utils/formatters";
import { resolveMediaUrl } from "../../utils/media";

export default function ManagePropertiesPage() {
  useDocumentTitle("Manage Properties", "Create, edit, price, and curate ESTORA real estate inventory.");
  const dispatch = useDispatch();

  const [properties, setProperties] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = () => {
    setLoading(true);
    const params = { page_size: 50 };
    if (search.trim()) params.search = search.trim();
    if (statusFilter) params.status = statusFilter;
    propertyService
      .list(params)
      .then((res) => setProperties(res.results || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [search, statusFilter]);

  const handleQuickPatch = async (prop, patch, message) => {
    try {
      const updated = await propertyService.update(prop.id, patch);
      setProperties((prev) => prev.map((p) => (p.id === prop.id ? updated : p)));
      dispatch(pushToast({ type: "success", title: "Property updated", message }));
    } catch (err) {
      dispatch(pushToast({ type: "error", title: "Update failed", message: extractApiError(err) }));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await propertyService.remove(deleteTarget.id);
      setProperties((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      dispatch(pushToast({ type: "success", title: "Property removed", message: deleteTarget.title }));
    } catch (err) {
      dispatch(pushToast({ type: "error", title: "Delete failed", message: extractApiError(err) }));
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div>
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 pb-4 mb-4" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
        <div>
          <h1 style={{ fontSize: "clamp(2rem, 3.2vw, 2.75rem)" }}>Manage Properties</h1>
          <p className="mb-0 mt-1" style={{ fontSize: "0.94rem" }}>
            Update pricing, availability status, featured curation, and photography.
          </p>
        </div>
        <Link to="/admin/properties/new" className="estora-btn estora-btn-primary estora-btn-sm">
          <Plus size={15} aria-hidden="true" />
          Add Property
        </Link>
      </div>

      <div className="estora-surface p-3 mb-4 row g-3 align-items-end">
        <div className="col-md-6">
          <label htmlFor="admin-prop-search" className="estora-field-label">Search Properties</label>
          <input
            id="admin-prop-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Title, neighborhood, or city…"
            className="estora-input"
          />
        </div>
        <div className="col-md-3">
          <label htmlFor="admin-prop-status" className="estora-field-label">Status</label>
          <select
            id="admin-prop-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="estora-select"
          >
            <option value="">All Statuses</option>
            <option value="available">Available</option>
            <option value="reserved">Reserved</option>
            <option value="sold">Sold</option>
            <option value="rented">Rented</option>
            <option value="off_market">Off Market</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="estora-surface p-5 text-center">Loading inventory…</div>
      ) : (
        <div className="estora-table-wrap">
          <table className="estora-table">
            <thead>
              <tr>
                <th>Residence</th>
                <th>Location</th>
                <th>Price</th>
                <th>Status</th>
                <th>Featured</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {properties.map((prop) => (
                <tr key={prop.id}>
                  <td>
                    <div className="d-flex align-items-center gap-3">
                      <img
                        src={resolveMediaUrl(prop.primary_image_url)}
                        alt={prop.title}
                        style={{ width: 64, height: 46, objectFit: "cover", borderRadius: "var(--radius-xs)" }}
                      />
                      <div>
                        <div className="fw-medium">{prop.title}</div>
                        <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }} className="tabular-nums">
                          {prop.bedrooms} Bed · {formatArea(prop.area_sqft)} · {prop.category_detail?.name}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>{prop.location_detail?.name}</td>
                  <td className="tabular-nums fw-medium">
                    {formatINR(prop.price, { listingType: prop.listing_type })}
                  </td>
                  <td>
                    <select
                      aria-label={`Change status for ${prop.title}`}
                      value={prop.status}
                      onChange={(e) =>
                        handleQuickPatch(prop, { status: e.target.value }, `Status -> ${formatStatusLabel(e.target.value)}`)
                      }
                      className={`estora-select estora-status-chip ${statusClassName(prop.status)}`}
                      style={{ width: "auto", padding: "0.3rem 0.6rem", fontSize: "0.82rem" }}
                    >
                      <option value="available">Available</option>
                      <option value="reserved">Reserved</option>
                      <option value="sold">Sold</option>
                      <option value="rented">Rented</option>
                      <option value="off_market">Off Market</option>
                    </select>
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() =>
                        handleQuickPatch(
                          prop,
                          { is_featured: !prop.is_featured },
                          prop.is_featured ? "Removed from featured" : "Marked as featured"
                        )
                      }
                      className={`estora-btn estora-btn-sm ${
                        prop.is_featured ? "estora-btn-bronze" : "estora-btn-outline"
                      }`}
                      aria-label={`Toggle featured for ${prop.title}`}
                    >
                      <Star size={14} fill={prop.is_featured ? "currentColor" : "none"} aria-hidden="true" />
                    </button>
                  </td>
                  <td className="text-end">
                    <div className="d-inline-flex gap-1">
                      <Link
                        to={`/admin/properties/${prop.id}/images`}
                        className="estora-btn estora-btn-sm estora-btn-outline"
                        aria-label={`Manage images for ${prop.title}`}
                        title="Manage Images"
                      >
                        <ImageIcon size={14} aria-hidden="true" />
                      </Link>
                      <Link
                        to={`/admin/properties/${prop.id}/edit`}
                        className="estora-btn estora-btn-sm estora-btn-outline"
                        aria-label={`Edit ${prop.title}`}
                        title="Edit Property"
                      >
                        <Edit3 size={14} aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(prop)}
                        className="estora-btn estora-btn-sm estora-btn-outline"
                        aria-label={`Delete ${prop.title}`}
                        title="Delete Property"
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-prop-heading"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 2000,
            backgroundColor: "var(--bg-overlay)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1.5rem",
          }}
        >
          <div className="estora-surface p-4 p-md-5" style={{ maxWidth: 460, width: "100%" }}>
            <h2 id="delete-prop-heading" className="h4 mb-2">
              Delete Residence?
            </h2>
            <p className="mb-4" style={{ fontSize: "0.94rem" }}>
              This permanently removes <strong>{deleteTarget.title}</strong> and its gallery records.
            </p>
            <div className="d-flex justify-content-end gap-2">
              <button type="button" onClick={() => setDeleteTarget(null)} className="estora-btn estora-btn-outline estora-btn-sm">
                Cancel
              </button>
              <button type="button" onClick={confirmDelete} className="estora-btn estora-btn-primary estora-btn-sm">
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

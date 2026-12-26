import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Trash2, Plus } from "lucide-react";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { adminService, propertyService } from "../../services/estoraApi";
import { fetchReferenceCatalog } from "../../store/slices/propertiesSlice";
import { toggleTheme, pushToast } from "../../store/slices/uiSlice";
import { extractApiError } from "../../services/apiClient";

export default function AdminSettingsPage() {
  useDocumentTitle("Settings", "Manage ESTORA property categories, amenities, theme, and storage settings.");
  const dispatch = useDispatch();

  const theme = useSelector((state) => state.ui.theme);
  const { categories, amenities } = useSelector((state) => state.properties);

  const [systemInfo, setSystemInfo] = useState(null);
  const [newCategory, setNewCategory] = useState({ name: "", tagline: "" });
  const [newAmenity, setNewAmenity] = useState({ name: "", category: "Architecture" });

  useEffect(() => {
    adminService.getAnalytics().then((res) => setSystemInfo(res.system));
  }, []);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.name.trim()) return;
    try {
      await propertyService.createCategory(newCategory);
      setNewCategory({ name: "", tagline: "" });
      dispatch(fetchReferenceCatalog());
      dispatch(pushToast({ type: "success", title: "Category added" }));
    } catch (err) {
      dispatch(pushToast({ type: "error", title: "Could not add category", message: extractApiError(err) }));
    }
  };

  const handleDeleteCategory = async (id) => {
    try {
      await propertyService.deleteCategory(id);
      dispatch(fetchReferenceCatalog());
      dispatch(pushToast({ type: "info", title: "Category removed" }));
    } catch (err) {
      dispatch(pushToast({ type: "error", title: "Cannot remove category", message: extractApiError(err, "Category has linked properties.") }));
    }
  };

  const handleAddAmenity = async (e) => {
    e.preventDefault();
    if (!newAmenity.name.trim()) return;
    try {
      await propertyService.createAmenity(newAmenity);
      setNewAmenity({ name: "", category: "Architecture" });
      dispatch(fetchReferenceCatalog());
      dispatch(pushToast({ type: "success", title: "Amenity added" }));
    } catch (err) {
      dispatch(pushToast({ type: "error", title: "Could not add amenity", message: extractApiError(err) }));
    }
  };

  const handleDeleteAmenity = async (id) => {
    await propertyService.deleteAmenity(id);
    dispatch(fetchReferenceCatalog());
    dispatch(pushToast({ type: "info", title: "Amenity removed" }));
  };

  return (
    <div>
      <div className="pb-4 mb-4" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
        <h1 style={{ fontSize: "clamp(2rem, 3.2vw, 2.75rem)" }}>Platform Settings</h1>
        <p className="mb-0 mt-1" style={{ fontSize: "0.94rem" }}>
          Configure architectural taxonomies, theme presentation, and media storage diagnostics.
        </p>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-lg-6">
          <div className="estora-surface p-4 h-100">
            <h2 className="h5 mb-3">Interface Theme &amp; Storage</h2>
            <div className="d-flex justify-content-between align-items-center py-2" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
              <span>Active Visual Mode</span>
              <button type="button" onClick={() => dispatch(toggleTheme())} className="estora-btn estora-btn-sm estora-btn-outline">
                {theme === "light" ? "Light (Daylight)" : "Dark (Nocturne)"}
              </button>
            </div>
            <div className="d-flex justify-content-between align-items-center py-2" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
              <span>Media Storage Backend</span>
              <strong className="text-uppercase">{systemInfo?.storage?.backend || "local"}</strong>
            </div>
            <div className="d-flex justify-content-between align-items-center py-2">
              <span>Demonstration Records</span>
              <strong className="tabular-nums">{systemInfo?.demo_listings_count ?? "—"}</strong>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="estora-surface p-4 h-100">
            <h2 className="h5 mb-3">Verification Policy</h2>
            <p className="mb-0" style={{ fontSize: "0.92rem" }}>
              Seeded sample residences remain marked as demonstration data until an administrator
              verifies documentation and toggles <strong>Verified Mandate</strong> in the Edit
              Property workspace.
            </p>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <div className="estora-surface p-4">
            <h2 className="h5 mb-3">Property Categories</h2>
            <form onSubmit={handleAddCategory} className="d-flex gap-2 mb-3">
              <label htmlFor="new-cat-name" className="visually-hidden">Category name</label>
              <input
                id="new-cat-name"
                value={newCategory.name}
                onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                placeholder="New category…"
                className="estora-input"
              />
              <button type="submit" className="estora-btn estora-btn-primary estora-btn-sm">
                <Plus size={14} aria-hidden="true" />
                Add
              </button>
            </form>
            <ul className="list-unstyled mb-0">
              {categories.map((c) => (
                <li key={c.id} className="d-flex justify-content-between align-items-center py-2" style={{ borderTop: "1px solid var(--border-hairline)" }}>
                  <span>{c.name}</span>
                  <button type="button" onClick={() => handleDeleteCategory(c.id)} className="estora-btn-ghost p-1" aria-label={`Delete ${c.name}`}>
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="estora-surface p-4">
            <h2 className="h5 mb-3">Residence Amenities</h2>
            <form onSubmit={handleAddAmenity} className="d-flex gap-2 mb-3">
              <label htmlFor="new-am-name" className="visually-hidden">Amenity name</label>
              <input
                id="new-am-name"
                value={newAmenity.name}
                onChange={(e) => setNewAmenity({ ...newAmenity, name: e.target.value })}
                placeholder="New amenity…"
                className="estora-input"
              />
              <button type="submit" className="estora-btn estora-btn-primary estora-btn-sm">
                <Plus size={14} aria-hidden="true" />
                Add
              </button>
            </form>
            <ul className="list-unstyled mb-0">
              {amenities.map((a) => (
                <li key={a.id} className="d-flex justify-content-between align-items-center py-2" style={{ borderTop: "1px solid var(--border-hairline)" }}>
                  <span>{a.name} <small style={{ color: "var(--text-muted)" }}>({a.category})</small></span>
                  <button type="button" onClick={() => handleDeleteAmenity(a.id)} className="estora-btn-ghost p-1" aria-label={`Delete ${a.name}`}>
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

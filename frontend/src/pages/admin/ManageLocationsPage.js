import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Edit3, Plus, Trash2 } from "lucide-react";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { locationService } from "../../services/estoraApi";
import { fetchReferenceCatalog } from "../../store/slices/propertiesSlice";
import { extractApiError } from "../../services/apiClient";
import { pushToast } from "../../store/slices/uiSlice";
import { resolveMediaUrl, ARCH_IMAGES } from "../../utils/media";

const EMPTY_LOC = {
  name: "",
  state: "",
  country: "India",
  tagline: "",
  description: "",
  architectural_character: "",
  display_order: 0,
  is_featured: true,
};

export default function ManageLocationsPage() {
  useDocumentTitle("Manage Locations", "Create, edit, and organize ESTORA cities and residential corridors.");
  const dispatch = useDispatch();

  const [locations, setLocations] = useState([]);
  const [form, setForm] = useState(EMPTY_LOC);
  const [coverFile, setCoverFile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = () => locationService.list().then((res) => setLocations(res || []));

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_LOC);
    setCoverFile(null);
    setError("");
    setShowForm(true);
  };

  const openEdit = (loc) => {
    setEditingId(loc.id);
    setForm({
      name: loc.name || "",
      state: loc.state || "",
      country: loc.country || "India",
      tagline: loc.tagline || "",
      description: loc.description || "",
      architectural_character: loc.architectural_character || "",
      display_order: loc.display_order ?? 0,
      is_featured: Boolean(loc.is_featured),
    });
    setCoverFile(null);
    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
      if (coverFile) fd.append("cover_image", coverFile);

      if (editingId) {
        await locationService.update(editingId, fd);
        dispatch(pushToast({ type: "success", title: "Location updated" }));
      } else {
        await locationService.create(fd);
        dispatch(pushToast({ type: "success", title: "Location created" }));
      }
      setShowForm(false);
      load();
      dispatch(fetchReferenceCatalog());
    } catch (err) {
      setError(extractApiError(err, "Unable to save location."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (loc) => {
    try {
      await locationService.remove(loc.id);
      load();
      dispatch(fetchReferenceCatalog());
      dispatch(pushToast({ type: "info", title: "Location removed", message: loc.name }));
    } catch (err) {
      dispatch(pushToast({ type: "error", title: "Cannot delete location", message: extractApiError(err, "Locations with linked properties cannot be deleted.") }));
    }
  };

  return (
    <div>
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 pb-4 mb-4" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
        <div>
          <h1 style={{ fontSize: "clamp(2rem, 3.2vw, 2.75rem)" }}>Manage Locations</h1>
          <p className="mb-0 mt-1" style={{ fontSize: "0.94rem" }}>
            Configure primary Indian cities and international destination markets.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="estora-btn estora-btn-primary estora-btn-sm">
          <Plus size={15} aria-hidden="true" />
          Add Location
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="estora-surface p-4 mb-4">
          <h2 className="h4 mb-3">{editingId ? "Edit Location" : "Create Location"}</h2>
          {error && (
            <div className="p-3 mb-3" role="alert" style={{ backgroundColor: "var(--status-sold-bg)", color: "var(--status-sold-fg)", borderRadius: "var(--radius-xs)" }}>
              {error}
            </div>
          )}
          <div className="row g-3">
            <div className="col-md-4">
              <label htmlFor="loc-name" className="estora-field-label">City Name</label>
              <input id="loc-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="estora-input" />
            </div>
            <div className="col-md-4">
              <label htmlFor="loc-state" className="estora-field-label">State / Emirate</label>
              <input id="loc-state" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="estora-input" />
            </div>
            <div className="col-md-4">
              <label htmlFor="loc-country" className="estora-field-label">Country</label>
              <input id="loc-country" required value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="estora-input" />
            </div>
            <div className="col-md-8">
              <label htmlFor="loc-tagline" className="estora-field-label">Editorial Tagline</label>
              <input id="loc-tagline" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="estora-input" />
            </div>
            <div className="col-md-4">
              <label htmlFor="loc-order" className="estora-field-label">Display Order</label>
              <input id="loc-order" type="number" value={form.display_order} onChange={(e) => setForm({ ...form, display_order: e.target.value })} className="estora-input tabular-nums" />
            </div>
            <div className="col-md-6">
              <label htmlFor="loc-desc" className="estora-field-label">Market Description</label>
              <textarea id="loc-desc" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="estora-textarea" />
            </div>
            <div className="col-md-6">
              <label htmlFor="loc-char" className="estora-field-label">Architectural Character</label>
              <textarea id="loc-char" rows={3} value={form.architectural_character} onChange={(e) => setForm({ ...form, architectural_character: e.target.value })} className="estora-textarea" />
            </div>
            <div className="col-md-6">
              <label htmlFor="loc-img" className="estora-field-label">Cover Image</label>
              <input id="loc-img" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setCoverFile(e.target.files?.[0] || null)} className="estora-input" />
            </div>
            <div className="col-md-6 d-flex align-items-end">
              <label className="d-flex align-items-center gap-2"><input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} /> Featured on Homepage</label>
            </div>
            <div className="col-12 d-flex gap-2">
              <button type="submit" disabled={saving} className="estora-btn estora-btn-primary estora-btn-sm">
                {saving ? "Saving…" : "Save Location"}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="estora-btn estora-btn-outline estora-btn-sm">
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="row g-4">
        {locations.map((loc) => (
          <div key={loc.id} className="col-md-6 col-xl-4">
            <div className="estora-surface overflow-hidden h-100 d-flex flex-column justify-content-between">
              <div>
                <div className="estora-media-frame" style={{ aspectRatio: "16 / 9" }}>
                  <img src={resolveMediaUrl(loc.cover_image_url, ARCH_IMAGES.villaCourtyard)} alt={loc.name} />
                </div>
                <div className="p-3">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <h2 className="h4 mb-0">{loc.name}</h2>
                      <div style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
                        {loc.state ? `${loc.state}, ` : ""}{loc.country}
                      </div>
                    </div>
                    <span className="tabular-nums" style={{ fontSize: "0.84rem", color: "var(--accent-ink)" }}>
                      {loc.properties_count ?? 0} active
                    </span>
                  </div>
                  <p className="mt-2 mb-0" style={{ fontSize: "0.88rem" }}>{loc.tagline}</p>
                </div>
              </div>
              <div className="px-3 pb-3 d-flex justify-content-end gap-1">
                <button type="button" onClick={() => openEdit(loc)} className="estora-btn estora-btn-sm estora-btn-outline" aria-label={`Edit ${loc.name}`}>
                  <Edit3 size={14} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => handleDelete(loc)} className="estora-btn estora-btn-sm estora-btn-outline" aria-label={`Delete ${loc.name}`}>
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

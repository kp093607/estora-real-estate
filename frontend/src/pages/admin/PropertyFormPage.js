import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { propertyService } from "../../services/estoraApi";
import { extractApiError } from "../../services/apiClient";
import { pushToast } from "../../store/slices/uiSlice";

export default function PropertyFormPage({ mode = "create" }) {
  const { id } = useParams();
  const isEdit = mode === "edit" && Boolean(id);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useDocumentTitle(isEdit ? "Edit Property" : "Add Property");

  const { locations, categories, amenities, agents } = useSelector((state) => state.properties);

  const [form, setForm] = useState({
    title: "",
    subtitle: "",
    description: "",
    architectural_notes: "",
    listing_type: "sale",
    status: "available",
    category: "",
    location: "",
    neighborhood: "",
    address_line: "",
    price: "",
    bedrooms: "4",
    bathrooms: "4",
    area_sqft: "",
    plot_area_sqft: "",
    built_year: "2025",
    facing: "East",
    furnishing: "semi_furnished",
    agent: "",
    floor_plan_notes: "",
    is_featured: false,
    is_demo_listing: false,
    is_verified: true,
    amenity_ids: [],
  });
  const [floorPlanFile, setFloorPlanFile] = useState(null);
  const [initialImages, setInitialImages] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit) return;
    setLoading(true);
    propertyService
      .detail(id)
      .then((prop) => {
        setForm({
          title: prop.title || "",
          subtitle: prop.subtitle || "",
          description: prop.description || "",
          architectural_notes: prop.architectural_notes || "",
          listing_type: prop.listing_type || "sale",
          status: prop.status || "available",
          category: String(prop.category || ""),
          location: String(prop.location || ""),
          neighborhood: prop.neighborhood || "",
          address_line: prop.address_line || "",
          price: prop.price || "",
          bedrooms: String(prop.bedrooms ?? 4),
          bathrooms: String(prop.bathrooms ?? 4),
          area_sqft: String(prop.area_sqft ?? ""),
          plot_area_sqft: prop.plot_area_sqft ? String(prop.plot_area_sqft) : "",
          built_year: prop.built_year ? String(prop.built_year) : "",
          facing: prop.facing || "",
          furnishing: prop.furnishing || "semi_furnished",
          agent: prop.agent ? String(prop.agent) : "",
          floor_plan_notes: prop.floor_plan_notes || "",
          is_featured: Boolean(prop.is_featured),
          is_demo_listing: Boolean(prop.is_demo_listing),
          is_verified: Boolean(prop.is_verified),
          amenity_ids: (prop.amenities_detail || []).map((a) => a.id),
        });
      })
      .catch((err) => setError(extractApiError(err, "Unable to load property record.")))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const toggleAmenity = (amId) => {
    setForm((prev) => ({
      ...prev,
      amenity_ids: prev.amenity_ids.includes(amId)
        ? prev.amenity_ids.filter((x) => x !== amId)
        : [...prev.amenity_ids, amId],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const fd = new FormData();
      const scalarFields = [
        "title",
        "subtitle",
        "description",
        "architectural_notes",
        "listing_type",
        "status",
        "category",
        "location",
        "neighborhood",
        "address_line",
        "price",
        "bedrooms",
        "bathrooms",
        "area_sqft",
        "plot_area_sqft",
        "built_year",
        "facing",
        "furnishing",
        "agent",
        "floor_plan_notes",
      ];
      scalarFields.forEach((key) => {
        if (form[key] !== "" && form[key] !== null && form[key] !== undefined) {
          fd.append(key, form[key]);
        }
      });
      fd.append("is_featured", String(form.is_featured));
      fd.append("is_demo_listing", String(form.is_demo_listing));
      fd.append("is_verified", String(form.is_verified));
      form.amenity_ids.forEach((amId) => fd.append("amenity_ids", String(amId)));

      if (floorPlanFile) {
        fd.append("floor_plan_image", floorPlanFile);
      }
      if (!isEdit && initialImages.length > 0) {
        initialImages.forEach((file) => fd.append("uploaded_images", file));
      }

      const savedProp = isEdit
        ? await propertyService.update(id, fd)
        : await propertyService.create(fd);

      dispatch(
        pushToast({
          type: "success",
          title: isEdit ? "Residence updated" : "Residence created",
          message: savedProp.title,
        })
      );
      navigate(`/admin/properties/${savedProp.id}/images`);
    } catch (err) {
      setError(extractApiError(err, "Unable to save property. Please check required fields."));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="estora-surface p-5 text-center">Loading property form…</div>;
  }

  return (
    <div>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 pb-4 mb-4" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
        <div>
          <Link to="/admin/properties" className="estora-btn estora-btn-ghost estora-btn-sm mb-2">
            <ArrowLeft size={15} aria-hidden="true" />
            Back to Properties
          </Link>
          <h1 style={{ fontSize: "clamp(2rem, 3.2vw, 2.75rem)" }}>
            {isEdit ? "Edit Residence" : "Add New Residence"}
          </h1>
        </div>
        {isEdit && (
          <Link to={`/admin/properties/${id}/images`} className="estora-btn estora-btn-outline estora-btn-sm">
            Manage Gallery Images
          </Link>
        )}
      </div>

      {error && (
        <div className="p-3 mb-4" role="alert" style={{ backgroundColor: "var(--status-sold-bg)", color: "var(--status-sold-fg)", borderRadius: "var(--radius-xs)" }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="estora-surface p-4 p-md-5">
        <div className="row g-3">
          <div className="col-md-8">
            <label htmlFor="pf-title" className="estora-field-label">Property Title</label>
            <input
              id="pf-title"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="The Travertine Courtyard Residence…"
              className="estora-input"
            />
          </div>
          <div className="col-md-4">
            <label htmlFor="pf-price" className="estora-field-label">Price (₹ INR)</label>
            <input
              id="pf-price"
              type="number"
              min="0"
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              placeholder="185000000"
              className="estora-input tabular-nums"
            />
          </div>

          <div className="col-12">
            <label htmlFor="pf-subtitle" className="estora-field-label">Architectural Subtitle</label>
            <input
              id="pf-subtitle"
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              placeholder="East-facing limestone villa overlooking mature rain trees…"
              className="estora-input"
            />
          </div>

          <div className="col-md-3">
            <label htmlFor="pf-location" className="estora-field-label">Location</label>
            <select
              id="pf-location"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="estora-select"
            >
              <option value="">Select Location…</option>
              {locations.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </div>

          <div className="col-md-3">
            <label htmlFor="pf-category" className="estora-field-label">Category</label>
            <select
              id="pf-category"
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="estora-select"
            >
              <option value="">Select Type…</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="col-md-3">
            <label htmlFor="pf-listing-type" className="estora-field-label">Listing Mode</label>
            <select
              id="pf-listing-type"
              value={form.listing_type}
              onChange={(e) => setForm({ ...form, listing_type: e.target.value })}
              className="estora-select"
            >
              <option value="sale">For Sale</option>
              <option value="rent">For Rent</option>
            </select>
          </div>

          <div className="col-md-3">
            <label htmlFor="pf-status" className="estora-field-label">Status</label>
            <select
              id="pf-status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="estora-select"
            >
              <option value="available">Available</option>
              <option value="reserved">Reserved</option>
              <option value="sold">Sold</option>
              <option value="rented">Rented</option>
              <option value="off_market">Off Market</option>
            </select>
          </div>

          <div className="col-md-4">
            <label htmlFor="pf-neighborhood" className="estora-field-label">Neighborhood</label>
            <input
              id="pf-neighborhood"
              value={form.neighborhood}
              onChange={(e) => setForm({ ...form, neighborhood: e.target.value })}
              placeholder="Boat Club Road"
              className="estora-input"
            />
          </div>

          <div className="col-md-5">
            <label htmlFor="pf-address" className="estora-field-label">Address Line</label>
            <input
              id="pf-address"
              value={form.address_line}
              onChange={(e) => setForm({ ...form, address_line: e.target.value })}
              className="estora-input"
            />
          </div>

          <div className="col-md-3">
            <label htmlFor="pf-agent" className="estora-field-label">Assigned Advisor</label>
            <select
              id="pf-agent"
              value={form.agent}
              onChange={(e) => setForm({ ...form, agent: e.target.value })}
              className="estora-select"
            >
              <option value="">Unassigned</option>
              {agents.map((a) => (
                <option key={a.id} value={a.id}>{a.full_name} ({a.office_city})</option>
              ))}
            </select>
          </div>

          <div className="col-6 col-md-2">
            <label htmlFor="pf-beds" className="estora-field-label">Bedrooms</label>
            <input
              id="pf-beds"
              type="number"
              min="0"
              required
              value={form.bedrooms}
              onChange={(e) => setForm({ ...form, bedrooms: e.target.value })}
              className="estora-input tabular-nums"
            />
          </div>
          <div className="col-6 col-md-2">
            <label htmlFor="pf-baths" className="estora-field-label">Bathrooms</label>
            <input
              id="pf-baths"
              type="number"
              min="0"
              required
              value={form.bathrooms}
              onChange={(e) => setForm({ ...form, bathrooms: e.target.value })}
              className="estora-input tabular-nums"
            />
          </div>
          <div className="col-6 col-md-2">
            <label htmlFor="pf-area" className="estora-field-label">Area (sq.ft)</label>
            <input
              id="pf-area"
              type="number"
              min="100"
              required
              value={form.area_sqft}
              onChange={(e) => setForm({ ...form, area_sqft: e.target.value })}
              className="estora-input tabular-nums"
            />
          </div>
          <div className="col-6 col-md-2">
            <label htmlFor="pf-plot" className="estora-field-label">Plot (sq.ft)</label>
            <input
              id="pf-plot"
              type="number"
              value={form.plot_area_sqft}
              onChange={(e) => setForm({ ...form, plot_area_sqft: e.target.value })}
              className="estora-input tabular-nums"
            />
          </div>
          <div className="col-6 col-md-2">
            <label htmlFor="pf-facing" className="estora-field-label">Facing</label>
            <input
              id="pf-facing"
              value={form.facing}
              onChange={(e) => setForm({ ...form, facing: e.target.value })}
              className="estora-input"
            />
          </div>
          <div className="col-6 col-md-2">
            <label htmlFor="pf-furnishing" className="estora-field-label">Furnishing</label>
            <select
              id="pf-furnishing"
              value={form.furnishing}
              onChange={(e) => setForm({ ...form, furnishing: e.target.value })}
              className="estora-select"
            >
              <option value="unfurnished">Unfurnished</option>
              <option value="semi_furnished">Semi-Furnished</option>
              <option value="fully_furnished">Fully Furnished</option>
            </select>
          </div>

          <div className="col-12">
            <label htmlFor="pf-desc" className="estora-field-label">Spatial Description</label>
            <textarea
              id="pf-desc"
              rows={4}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="estora-textarea"
            />
          </div>

          <div className="col-12">
            <label htmlFor="pf-arch" className="estora-field-label">Material &amp; Architectural Notes</label>
            <textarea
              id="pf-arch"
              rows={2}
              value={form.architectural_notes}
              onChange={(e) => setForm({ ...form, architectural_notes: e.target.value })}
              className="estora-textarea"
            />
          </div>

          {/* Amenities */}
          <div className="col-12">
            <div className="estora-field-label">Amenities</div>
            <div className="row g-2">
              {amenities.map((am) => (
                <div key={am.id} className="col-6 col-md-4 col-lg-3">
                  <label className="d-flex align-items-center gap-2 p-2 estora-surface" style={{ cursor: "pointer", fontSize: "0.86rem" }}>
                    <input
                      type="checkbox"
                      checked={form.amenity_ids.includes(am.id)}
                      onChange={() => toggleAmenity(am.id)}
                    />
                    <span>{am.name}</span>
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Floor Plan & Initial Images */}
          <div className="col-md-6">
            <label htmlFor="pf-fp-img" className="estora-field-label">Floor Plan Image (Optional)</label>
            <input
              id="pf-fp-img"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setFloorPlanFile(e.target.files?.[0] || null)}
              className="estora-input"
            />
          </div>

          {!isEdit && (
            <div className="col-md-6">
              <label htmlFor="pf-imgs" className="estora-field-label">Initial Property Images (Multi-select)</label>
              <input
                id="pf-imgs"
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setInitialImages(Array.from(e.target.files || []))}
                className="estora-input"
              />
            </div>
          )}

          {/* Flags */}
          <div className="col-12 d-flex flex-wrap gap-4 pt-2">
            <label className="d-flex align-items-center gap-2" style={{ cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
              />
              <span>Feature on Homepage</span>
            </label>
            <label className="d-flex align-items-center gap-2" style={{ cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={form.is_verified}
                onChange={(e) => setForm({ ...form, is_verified: e.target.checked })}
              />
              <span>Verified Mandate</span>
            </label>
            <label className="d-flex align-items-center gap-2" style={{ cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={form.is_demo_listing}
                onChange={(e) => setForm({ ...form, is_demo_listing: e.target.checked })}
              />
              <span>Mark as Demonstration Listing</span>
            </label>
          </div>

          <div className="col-12 pt-3">
            <button type="submit" disabled={saving} className="estora-btn estora-btn-primary">
              <Save size={15} aria-hidden="true" />
              {saving ? "Saving…" : isEdit ? "Save Changes" : "Create Property & Manage Images"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

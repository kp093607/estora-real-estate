import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { ArrowLeft, Star, Trash2, Upload } from "lucide-react";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { propertyService } from "../../services/estoraApi";
import { extractApiError } from "../../services/apiClient";
import { pushToast } from "../../store/slices/uiSlice";

export default function PropertyImagesPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useDocumentTitle("Property Images", "Upload, sequence, and designate primary architectural gallery photography.");

  const [allProperties, setAllProperties] = useState([]);
  const [selectedPropId, setSelectedPropId] = useState(id || "");
  const [images, setImages] = useState([]);
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    propertyService.list({ page_size: 100 }).then((res) => {
      const list = res.results || [];
      setAllProperties(list);
      if (!id && list.length > 0) {
        setSelectedPropId(String(list[0].id));
      }
    });
  }, [id]);

  useEffect(() => {
    if (id) setSelectedPropId(id);
  }, [id]);

  const loadImages = (propId) => {
    if (!propId) return;
    propertyService.listImages(propId).then((res) => setImages(res || []));
  };

  useEffect(() => {
    loadImages(selectedPropId);
  }, [selectedPropId]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedPropId || files.length === 0) return;
    setUploading(true);
    try {
      const fd = new FormData();
      files.forEach((f) => fd.append("images", f));
      await propertyService.uploadImages(selectedPropId, fd);
      setFiles([]);
      loadImages(selectedPropId);
      dispatch(
        pushToast({
          type: "success",
          title: "Images uploaded",
          message: `${files.length} photograph(s) added to gallery.`,
        })
      );
    } catch (err) {
      dispatch(pushToast({ type: "error", title: "Upload failed", message: extractApiError(err) }));
    } finally {
      setUploading(false);
    }
  };

  const handleSetPrimary = async (imageId) => {
    await propertyService.updateImage(selectedPropId, imageId, { is_primary: true });
    loadImages(selectedPropId);
    dispatch(pushToast({ type: "success", title: "Primary cover updated" }));
  };

  const handleDelete = async (imageId) => {
    await propertyService.deleteImage(selectedPropId, imageId);
    loadImages(selectedPropId);
    dispatch(pushToast({ type: "info", title: "Image removed from gallery" }));
  };

  return (
    <div>
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 pb-4 mb-4" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
        <div>
          <Link to="/admin/properties" className="estora-btn estora-btn-ghost estora-btn-sm mb-2">
            <ArrowLeft size={15} aria-hidden="true" />
            Manage Properties
          </Link>
          <h1 style={{ fontSize: "clamp(2rem, 3.2vw, 2.75rem)" }}>Property Gallery Studio</h1>
        </div>
        <div style={{ minWidth: 280 }}>
          <label htmlFor="img-prop-select" className="estora-field-label">Select Residence</label>
          <select
            id="img-prop-select"
            value={selectedPropId}
            onChange={(e) => {
              setSelectedPropId(e.target.value);
              navigate(`/admin/properties/${e.target.value}/images`);
            }}
            className="estora-select"
          >
            {allProperties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} — {p.location_detail?.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Upload Form */}
      <form onSubmit={handleUpload} className="estora-surface p-4 mb-4 d-flex flex-column flex-md-row align-items-md-end gap-3">
        <div className="flex-grow-1">
          <label htmlFor="gallery-upload-input" className="estora-field-label">
            Upload High-Resolution Photographs (JPG, PNG, WebP · Max 5 MB each)
          </label>
          <input
            id="gallery-upload-input"
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setFiles(Array.from(e.target.files || []))}
            className="estora-input"
          />
        </div>
        <button type="submit" disabled={uploading || files.length === 0} className="estora-btn estora-btn-primary">
          <Upload size={15} aria-hidden="true" />
          {uploading ? "Uploading…" : `Upload (${files.length})`}
        </button>
      </form>

      {/* Existing Gallery */}
      {images.length === 0 ? (
        <div className="estora-surface p-5 text-center">No images uploaded for this property yet.</div>
      ) : (
        <div className="row g-4">
          {images.map((img) => (
            <div key={img.id} className="col-md-6 col-lg-4">
              <div className="estora-surface overflow-hidden">
                <div className="estora-media-frame" style={{ aspectRatio: "16 / 10" }}>
                  <img src={img.image_url} alt={img.alt_text || "Property view"} />
                </div>
                <div className="p-3 d-flex align-items-center justify-content-between gap-2">
                  <div>
                    <span className={`estora-status-chip ${img.is_primary ? "estora-status-available" : "estora-status-neutral"}`}>
                      {img.is_primary ? "Primary Cover" : `Order #${img.display_order + 1}`}
                    </span>
                  </div>
                  <div className="d-flex gap-1">
                    {!img.is_primary && (
                      <button
                        type="button"
                        onClick={() => handleSetPrimary(img.id)}
                        className="estora-btn estora-btn-sm estora-btn-outline"
                        aria-label="Set as primary cover"
                        title="Set as Primary Cover"
                      >
                        <Star size={14} aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(img.id)}
                      className="estora-btn estora-btn-sm estora-btn-outline"
                      aria-label="Delete image"
                      title="Delete Image"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

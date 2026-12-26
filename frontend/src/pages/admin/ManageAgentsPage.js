import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Plus, Edit3 } from "lucide-react";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { agentService } from "../../services/estoraApi";
import { fetchReferenceCatalog } from "../../store/slices/propertiesSlice";
import { extractApiError } from "../../services/apiClient";
import { pushToast } from "../../store/slices/uiSlice";
import AgentMonogram from "../../components/common/AgentMonogram";

const EMPTY_AGENT = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  password: "",
  license_number: "",
  title: "Principal Property Advisor",
  experience_years: 5,
  specialization: "Architectural Villas & Residences",
  office_city: "Chennai",
  languages: "English",
  bio: "",
  is_featured: true,
  is_active: true,
};

export default function ManageAgentsPage() {
  useDocumentTitle("Manage Agents", "Add and manage ESTORA regional property advisors.");
  const dispatch = useDispatch();

  const [agents, setAgents] = useState([]);
  const [form, setForm] = useState(EMPTY_AGENT);
  const [editingId, setEditingId] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    agentService.list().then((res) => setAgents(res || []));
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_AGENT);
    setImageFile(null);
    setError("");
    setShowForm(true);
  };

  const openEdit = (ag) => {
    setEditingId(ag.id);
    setForm({
      first_name: ag.first_name || "",
      last_name: ag.last_name || "",
      email: ag.email || "",
      phone: ag.phone || "",
      password: "",
      license_number: ag.license_number || "",
      title: ag.title || "",
      experience_years: ag.experience_years ?? 5,
      specialization: ag.specialization || "",
      office_city: ag.office_city || "",
      languages: ag.languages || "",
      bio: ag.bio || "",
      is_featured: Boolean(ag.is_featured),
      is_active: Boolean(ag.is_active),
    });
    setImageFile(null);
    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === "password" && !v) return;
        fd.append(k, String(v));
      });
      if (imageFile) {
        fd.append("profile_image", imageFile);
      }

      if (editingId) {
        await agentService.update(editingId, fd);
        dispatch(pushToast({ type: "success", title: "Advisor updated" }));
      } else {
        await agentService.create(fd);
        dispatch(pushToast({ type: "success", title: "Advisor created" }));
      }
      setShowForm(false);
      load();
      dispatch(fetchReferenceCatalog());
    } catch (err) {
      setError(extractApiError(err, "Unable to save advisor."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 pb-4 mb-4" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
        <div>
          <h1 style={{ fontSize: "clamp(2rem, 3.2vw, 2.75rem)" }}>Manage Advisors</h1>
          <p className="mb-0 mt-1" style={{ fontSize: "0.94rem" }}>
            Provision agent profiles, city assignments, and license credentials.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="estora-btn estora-btn-primary estora-btn-sm">
          <Plus size={15} aria-hidden="true" />
          Add Advisor
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="estora-surface p-4 mb-4">
          <h2 className="h4 mb-3">{editingId ? "Edit Advisor" : "New Property Advisor"}</h2>
          {error && (
            <div className="p-3 mb-3" role="alert" style={{ backgroundColor: "var(--status-sold-bg)", color: "var(--status-sold-fg)", borderRadius: "var(--radius-xs)" }}>
              {error}
            </div>
          )}
          <div className="row g-3">
            <div className="col-md-4">
              <label htmlFor="ag-first" className="estora-field-label">First Name</label>
              <input id="ag-first" required value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} className="estora-input" />
            </div>
            <div className="col-md-4">
              <label htmlFor="ag-last" className="estora-field-label">Last Name</label>
              <input id="ag-last" required value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} className="estora-input" />
            </div>
            <div className="col-md-4">
              <label htmlFor="ag-email" className="estora-field-label">Email</label>
              <input id="ag-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="estora-input" />
            </div>
            <div className="col-md-4">
              <label htmlFor="ag-phone" className="estora-field-label">Phone</label>
              <input id="ag-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="estora-input" />
            </div>
            <div className="col-md-4">
              <label htmlFor="ag-lic" className="estora-field-label">RERA / License Number</label>
              <input id="ag-lic" required value={form.license_number} onChange={(e) => setForm({ ...form, license_number: e.target.value })} className="estora-input" />
            </div>
            <div className="col-md-4">
              <label htmlFor="ag-city" className="estora-field-label">Office City</label>
              <input id="ag-city" required value={form.office_city} onChange={(e) => setForm({ ...form, office_city: e.target.value })} className="estora-input" />
            </div>
            <div className="col-md-4">
              <label htmlFor="ag-title" className="estora-field-label">Role Title</label>
              <input id="ag-title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="estora-input" />
            </div>
            <div className="col-md-4">
              <label htmlFor="ag-spec" className="estora-field-label">Specialization</label>
              <input id="ag-spec" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} className="estora-input" />
            </div>
            <div className="col-md-2">
              <label htmlFor="ag-exp" className="estora-field-label">Years Exp.</label>
              <input id="ag-exp" type="number" min="0" value={form.experience_years} onChange={(e) => setForm({ ...form, experience_years: e.target.value })} className="estora-input tabular-nums" />
            </div>
            <div className="col-md-2">
              <label htmlFor="ag-pass" className="estora-field-label">{editingId ? "New Password" : "Temp Password"}</label>
              <input id="ag-pass" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Optional…" className="estora-input" />
            </div>
            <div className="col-md-6">
              <label htmlFor="ag-lang" className="estora-field-label">Languages</label>
              <input id="ag-lang" value={form.languages} onChange={(e) => setForm({ ...form, languages: e.target.value })} className="estora-input" />
            </div>
            <div className="col-md-6">
              <label htmlFor="ag-img" className="estora-field-label">Portrait Image (Optional)</label>
              <input id="ag-img" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setImageFile(e.target.files?.[0] || null)} className="estora-input" />
            </div>
            <div className="col-12">
              <label htmlFor="ag-bio" className="estora-field-label">Advisory Bio</label>
              <textarea id="ag-bio" rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="estora-textarea" />
            </div>
            <div className="col-12 d-flex gap-4">
              <label className="d-flex align-items-center gap-2"><input type="checkbox" checked={form.is_featured} onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} /> Featured on Homepage</label>
              <label className="d-flex align-items-center gap-2"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> Active Account</label>
            </div>
            <div className="col-12 d-flex gap-2">
              <button type="submit" disabled={saving} className="estora-btn estora-btn-primary estora-btn-sm">
                {saving ? "Saving…" : "Save Advisor"}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="estora-btn estora-btn-outline estora-btn-sm">
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="row g-4">
        {agents.map((ag) => (
          <div key={ag.id} className="col-md-6 col-xl-4">
            <div className="estora-surface p-4 h-100 d-flex flex-column justify-content-between">
              <div>
                <div className="mb-3">
                  <AgentMonogram agent={ag} height={200} />
                </div>
                <div className="d-flex justify-content-between align-items-start gap-2">
                  <div>
                    <h2 className="h4 mb-0">{ag.full_name}</h2>
                    <div style={{ fontSize: "0.86rem", color: "var(--accent-ink)" }}>{ag.title}</div>
                  </div>
                  <button type="button" onClick={() => openEdit(ag)} className="estora-btn estora-btn-sm estora-btn-outline" aria-label={`Edit ${ag.full_name}`}>
                    <Edit3 size={14} aria-hidden="true" />
                  </button>
                </div>
                <div className="mt-2" style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
                  {ag.office_city} · {ag.license_number}
                </div>
              </div>
              <div className="mt-3 pt-2 d-flex justify-content-between" style={{ borderTop: "1px solid var(--border-hairline)", fontSize: "0.84rem" }}>
                <span>{ag.properties_count ?? 0} assigned homes</span>
                <span className={`estora-status-chip ${ag.is_active ? "estora-status-available" : "estora-status-sold"}`}>
                  {ag.is_active ? "Active" : "Inactive"}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

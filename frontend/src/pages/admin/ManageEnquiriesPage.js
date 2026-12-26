import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { adminService } from "../../services/estoraApi";
import { extractApiError } from "../../services/apiClient";
import { pushToast } from "../../store/slices/uiSlice";
import { formatDate, formatStatusLabel, statusClassName } from "../../utils/formatters";

export default function ManageEnquiriesPage() {
  useDocumentTitle("Manage Enquiries", "Triage client viewing requests, assign advisors, and record notes.");
  const dispatch = useDispatch();
  const agents = useSelector((state) => state.properties.agents);

  const [enquiries, setEnquiries] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [editPatch, setEditPatch] = useState({ status: "pending", assigned_agent: "", internal_notes: "" });
  const [saving, setSaving] = useState(false);

  const load = () => {
    const params = { page_size: 50 };
    if (statusFilter) params.status = statusFilter;
    if (search.trim()) params.search = search.trim();
    adminService.listEnquiries(params).then((res) => setEnquiries(res.results || []));
  };

  useEffect(() => {
    load();
  }, [statusFilter, search]);

  const openManage = (enq) => {
    setSelected(enq);
    setEditPatch({
      status: enq.status,
      assigned_agent: enq.assigned_agent ? String(enq.assigned_agent) : "",
      internal_notes: enq.internal_notes || "",
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const updated = await adminService.updateEnquiry(selected.id, {
        status: editPatch.status,
        assigned_agent: editPatch.assigned_agent ? Number(editPatch.assigned_agent) : null,
        internal_notes: editPatch.internal_notes,
      });
      setEnquiries((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
      setSelected(updated);
      dispatch(pushToast({ type: "success", title: "Enquiry updated" }));
    } catch (err) {
      dispatch(pushToast({ type: "error", title: "Update failed", message: extractApiError(err) }));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="pb-4 mb-4" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
        <h1 style={{ fontSize: "clamp(2rem, 3.2vw, 2.75rem)" }}>Manage Enquiries</h1>
        <p className="mb-0 mt-1" style={{ fontSize: "0.94rem" }}>
          Review incoming requests, update pipeline statuses, assign advisors, and add internal notes.
        </p>
      </div>

      <div className="estora-surface p-3 mb-4 row g-3">
        <div className="col-md-6">
          <label htmlFor="enq-adm-search" className="estora-field-label">Search Client or Property</label>
          <input
            id="enq-adm-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Client name, email, or message…"
            className="estora-input"
          />
        </div>
        <div className="col-md-3">
          <label htmlFor="enq-adm-status" className="estora-field-label">Status Filter</label>
          <select
            id="enq-adm-status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="estora-select"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in_review">In Review</option>
            <option value="contacted">Contacted</option>
            <option value="scheduled">Viewing Scheduled</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      <div className="row g-4">
        <div className={selected ? "col-lg-7" : "col-12"}>
          <div className="estora-table-wrap">
            <table className="estora-table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Residence / Type</th>
                  <th>Advisor</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th className="text-end">Manage</th>
                </tr>
              </thead>
              <tbody>
                {enquiries.map((enq) => (
                  <tr key={enq.id}>
                    <td>
                      <div className="fw-medium">{enq.full_name}</div>
                      <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{enq.email}</div>
                    </td>
                    <td>
                      <div>{enq.property_title || "General Advisory"}</div>
                      <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }} className="text-capitalize">
                        {enq.enquiry_type?.replace("_", " ")}
                      </div>
                    </td>
                    <td>{enq.assigned_agent_name || "Unassigned"}</td>
                    <td>
                      <span className={`estora-status-chip ${statusClassName(enq.status)}`}>
                        {formatStatusLabel(enq.status)}
                      </span>
                    </td>
                    <td className="tabular-nums" style={{ color: "var(--text-muted)" }}>
                      {formatDate(enq.created_at)}
                    </td>
                    <td className="text-end">
                      <button
                        type="button"
                        onClick={() => openManage(enq)}
                        className="estora-btn estora-btn-sm estora-btn-outline"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {selected && (
          <div className="col-lg-5">
            <form onSubmit={handleSave} className="estora-surface p-4">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <h2 className="h4 mb-0">{selected.full_name}</h2>
                  <div style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
                    {selected.email} {selected.phone ? `· ${selected.phone}` : ""}
                  </div>
                </div>
                <button type="button" onClick={() => setSelected(null)} className="estora-btn estora-btn-sm estora-btn-ghost">
                  Close
                </button>
              </div>

              <div className="p-3 mb-3" style={{ backgroundColor: "var(--bg-subtle)", borderRadius: "var(--radius-xs)", fontSize: "0.9rem" }}>
                {selected.message}
              </div>

              <div className="d-flex flex-column gap-3">
                <div>
                  <label htmlFor="enq-upd-status" className="estora-field-label">Workflow Status</label>
                  <select
                    id="enq-upd-status"
                    value={editPatch.status}
                    onChange={(e) => setEditPatch({ ...editPatch, status: e.target.value })}
                    className="estora-select"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_review">In Review</option>
                    <option value="contacted">Contacted</option>
                    <option value="scheduled">Viewing Scheduled</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="enq-upd-agent" className="estora-field-label">Assigned Advisor</label>
                  <select
                    id="enq-upd-agent"
                    value={editPatch.assigned_agent}
                    onChange={(e) => setEditPatch({ ...editPatch, assigned_agent: e.target.value })}
                    className="estora-select"
                  >
                    <option value="">Unassigned</option>
                    {agents.map((ag) => (
                      <option key={ag.id} value={ag.id}>{ag.full_name} ({ag.office_city})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="enq-upd-notes" className="estora-field-label">Internal Advisory Notes</label>
                  <textarea
                    id="enq-upd-notes"
                    rows={3}
                    value={editPatch.internal_notes}
                    onChange={(e) => setEditPatch({ ...editPatch, internal_notes: e.target.value })}
                    className="estora-textarea"
                  />
                </div>

                <button type="submit" disabled={saving} className="estora-btn estora-btn-primary">
                  {saving ? "Saving…" : "Update Enquiry"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

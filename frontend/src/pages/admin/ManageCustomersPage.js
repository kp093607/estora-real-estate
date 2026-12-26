import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { adminService } from "../../services/estoraApi";
import { pushToast } from "../../store/slices/uiSlice";
import { formatDate } from "../../utils/formatters";

export default function ManageCustomersPage() {
  useDocumentTitle("Manage Customers", "Inspect registered ESTORA client profiles and shortlist engagement.");
  const dispatch = useDispatch();

  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("");
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    const params = { page_size: 50 };
    if (search.trim()) params.search = search.trim();
    if (activeFilter !== "") params.is_active = activeFilter;
    adminService
      .listCustomers(params)
      .then((res) => setCustomers(res.results || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [search, activeFilter]);

  const inspectCustomer = async (id) => {
    const detail = await adminService.getCustomerDetail(id);
    setSelectedDetail(detail);
  };

  const toggleActive = async (cust) => {
    const updated = await adminService.updateCustomer(cust.id, { is_active: !cust.is_active });
    setCustomers((prev) => prev.map((c) => (c.id === cust.id ? { ...c, is_active: updated.is_active } : c)));
    dispatch(
      pushToast({
        type: "info",
        title: updated.is_active ? "Account activated" : "Account suspended",
        message: cust.email,
      })
    );
  };

  return (
    <div>
      <div className="pb-4 mb-4" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
        <h1 style={{ fontSize: "clamp(2rem, 3.2vw, 2.75rem)" }}>Manage Customers</h1>
        <p className="mb-0 mt-1" style={{ fontSize: "0.94rem" }}>
          Search client accounts, review saved homes, and oversee enquiry activity.
        </p>
      </div>

      <div className="estora-surface p-3 mb-4 row g-3">
        <div className="col-md-6">
          <label htmlFor="cust-search" className="estora-field-label">Search Clients</label>
          <input
            id="cust-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Name, email, phone, or city…"
            className="estora-input"
          />
        </div>
        <div className="col-md-3">
          <label htmlFor="cust-active" className="estora-field-label">Account State</label>
          <select
            id="cust-active"
            value={activeFilter}
            onChange={(e) => setActiveFilter(e.target.value)}
            className="estora-select"
          >
            <option value="">All Accounts</option>
            <option value="true">Active Only</option>
            <option value="false">Suspended</option>
          </select>
        </div>
      </div>

      <div className="row g-4">
        <div className={selectedDetail ? "col-lg-7" : "col-12"}>
          {loading ? (
            <div className="estora-surface p-5 text-center">Loading clients…</div>
          ) : customers.length === 0 ? (
            <div className="estora-surface p-5 text-center">No customer records match your filter.</div>
          ) : (
            <div className="estora-table-wrap">
              <table className="estora-table">
                <thead>
                  <tr>
                    <th>Client</th>
                    <th>City</th>
                    <th>Saved</th>
                    <th>Enquiries</th>
                    <th>Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <div className="fw-medium">{c.full_name}</div>
                        <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{c.email}</div>
                      </td>
                      <td>{c.profile?.city || "—"}</td>
                      <td className="tabular-nums">{c.saved_count ?? 0}</td>
                      <td className="tabular-nums">{c.enquiries_count ?? 0}</td>
                      <td>
                        <span className={`estora-status-chip ${c.is_active ? "estora-status-available" : "estora-status-sold"}`}>
                          {c.is_active ? "Active" : "Suspended"}
                        </span>
                      </td>
                      <td className="text-end">
                        <div className="d-inline-flex gap-1">
                          <button
                            type="button"
                            onClick={() => inspectCustomer(c.id)}
                            className="estora-btn estora-btn-sm estora-btn-outline"
                          >
                            Inspect
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleActive(c)}
                            className="estora-btn estora-btn-sm estora-btn-ghost"
                          >
                            {c.is_active ? "Suspend" : "Activate"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {selectedDetail && (
          <div className="col-lg-5">
            <div className="estora-surface p-4">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <h2 className="h4 mb-0">{selectedDetail.full_name}</h2>
                  <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>{selectedDetail.email}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedDetail(null)}
                  className="estora-btn estora-btn-sm estora-btn-ghost"
                >
                  Close
                </button>
              </div>
              <div className="mb-3" style={{ fontSize: "0.9rem" }}>
                <div>Phone: {selectedDetail.phone || "—"}</div>
                <div>Joined: {formatDate(selectedDetail.created_at)}</div>
                <div>City: {selectedDetail.profile?.city || "—"}</div>
              </div>
              <h3 className="h6 mt-3">Shortlisted Homes ({selectedDetail.saved_properties?.length || 0})</h3>
              <ul className="list-unstyled mb-3" style={{ fontSize: "0.88rem" }}>
                {(selectedDetail.saved_properties || []).map((sp) => (
                  <li key={sp.id} className="py-1" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
                    {sp.title} · {sp.location}
                  </li>
                ))}
              </ul>
              <h3 className="h6">Enquiries ({selectedDetail.enquiries?.length || 0})</h3>
              <ul className="list-unstyled mb-0" style={{ fontSize: "0.88rem" }}>
                {(selectedDetail.enquiries || []).map((enq) => (
                  <li key={enq.id} className="py-1" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
                    {enq.property_title || "General"} — {enq.status}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

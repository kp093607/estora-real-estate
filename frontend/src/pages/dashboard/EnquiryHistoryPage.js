import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { enquiryService } from "../../services/estoraApi";
import { formatDate, formatStatusLabel, statusClassName } from "../../utils/formatters";

export default function EnquiryHistoryPage() {
  useDocumentTitle("Enquiry History", "Track your ESTORA viewing requests and advisor correspondence.");
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    enquiryService
      .list()
      .then((res) => setEnquiries(res.results || res || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 pb-4 mb-4" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
        <div>
          <h1 style={{ fontSize: "clamp(2rem, 3.2vw, 2.75rem)" }}>Enquiry History</h1>
          <p className="mb-0 mt-1" style={{ fontSize: "0.94rem" }}>
            Live status updates on your viewing appointments and dossier requests.
          </p>
        </div>
        <Link to="/contact" className="estora-btn estora-btn-outline estora-btn-sm">
          New Enquiry
        </Link>
      </div>

      {loading ? (
        <div className="estora-surface p-5 text-center">Loading enquiry history…</div>
      ) : enquiries.length === 0 ? (
        <div className="estora-surface p-5 text-center">
          <h2 className="h4 mb-2">No Enquiries Logged Yet</h2>
          <p className="mx-auto mb-4">
            Submit a viewing or pricing request from any property dossier to track progress here.
          </p>
          <Link to="/properties" className="estora-btn estora-btn-primary">
            Explore Properties
          </Link>
        </div>
      ) : (
        <div className="estora-table-wrap">
          <table className="estora-table">
            <thead>
              <tr>
                <th>Residence / Topic</th>
                <th>Type</th>
                <th>Advisor</th>
                <th>Preferred Visit</th>
                <th>Status</th>
                <th>Submitted</th>
              </tr>
            </thead>
            <tbody>
              {enquiries.map((enq) => (
                <tr key={enq.id}>
                  <td>
                    {enq.property_slug ? (
                      <Link to={`/properties/${enq.property_slug}`} className="fw-medium">
                        {enq.property_title}
                      </Link>
                    ) : (
                      <span className="fw-medium">General Advisory</span>
                    )}
                    <div style={{ fontSize: "0.82rem", color: "var(--text-muted)", maxWidth: 340 }}>
                      {enq.message}
                    </div>
                  </td>
                  <td className="text-capitalize">{enq.enquiry_type?.replace("_", " ")}</td>
                  <td>{enq.assigned_agent_name || "Concierge Desk"}</td>
                  <td className="tabular-nums">{formatDate(enq.preferred_visit_date)}</td>
                  <td>
                    <span className={`estora-status-chip ${statusClassName(enq.status)}`}>
                      {formatStatusLabel(enq.status)}
                    </span>
                  </td>
                  <td className="tabular-nums" style={{ color: "var(--text-muted)" }}>
                    {formatDate(enq.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

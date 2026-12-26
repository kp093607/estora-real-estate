import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Plus } from "lucide-react";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { adminService } from "../../services/estoraApi";
import EditorialBarChart from "../../components/common/EditorialBarChart";
import { formatDate, formatINR, formatStatusLabel, statusClassName } from "../../utils/formatters";

export default function AdminDashboardPage() {
  useDocumentTitle("Admin Dashboard", "ESTORA operational overview and live portfolio analytics.");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getAnalytics()
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="estora-surface p-5 text-center" style={{ color: "var(--text-muted)" }}>
        Loading operational metrics…
      </div>
    );
  }

  const s = data.summary || {};

  const kpis = [
    { label: "Total Properties", value: s.total_properties },
    { label: "Available Homes", value: s.available_properties },
    { label: "Sold Properties", value: s.sold_properties },
    { label: "Rental Holdings", value: s.rental_properties },
    { label: "Registered Customers", value: s.total_customers },
    { label: "Active Advisors", value: s.total_agents },
    { label: "Total Enquiries", value: s.total_enquiries },
    { label: "Pending Enquiries", value: s.pending_enquiries },
  ];

  return (
    <div>
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 pb-4 mb-4" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
        <div>
          <h1 style={{ fontSize: "clamp(2rem, 3.2vw, 2.75rem)" }}>Admin Studio Overview</h1>
          <p className="mb-0 mt-1" style={{ fontSize: "0.94rem" }}>
            Live metrics across ESTORA properties, enquiries, advisors, and client accounts.
          </p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/admin/analytics" className="estora-btn estora-btn-outline estora-btn-sm">
            Deep Analytics
          </Link>
          <Link to="/admin/properties/new" className="estora-btn estora-btn-primary estora-btn-sm">
            <Plus size={15} aria-hidden="true" />
            Add Property
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="row g-3 mb-4">
        {kpis.map((item) => (
          <div key={item.label} className="col-6 col-md-3">
            <div className="estora-surface p-3 p-md-4 h-100">
              <div style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>{item.label}</div>
              <div className="font-display tabular-nums mt-2" style={{ fontSize: "2.25rem", lineHeight: 1 }}>
                {item.value ?? 0}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Portfolio Valuation Strip */}
      <div className="estora-surface p-4 mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <div style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
            Aggregate Sale Inventory Valuation
          </div>
          <div className="font-display tabular-nums mt-1" style={{ fontSize: "2.1rem" }}>
            {formatINR(s.total_sale_portfolio_inr)}
          </div>
        </div>
        <div style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>
          Demonstration listings: <strong className="tabular-nums">{data.system?.demo_listings_count}</strong> ·
          Verified mandates: <strong className="tabular-nums">{data.system?.verified_listings_count}</strong>
        </div>
      </div>

      {/* Distribution Charts */}
      <div className="row g-4 mb-5">
        <div className="col-lg-6">
          <EditorialBarChart
            title="Inventory by Location"
            subtitle="Active property count per geography"
            items={(data.distribution?.by_location || []).map((item) => ({
              label: `${item.name} (${item.country})`,
              value: item.count,
            }))}
          />
        </div>
        <div className="col-lg-6">
          <EditorialBarChart
            title="Collection Distribution"
            subtitle="Listings across architectural categories"
            items={(data.distribution?.by_category || []).map((item) => ({
              label: item.name,
              value: item.count,
            }))}
          />
        </div>
      </div>

      {/* Recent Enquiries */}
      <div>
        <div className="d-flex justify-content-between align-items-baseline mb-3">
          <h2 className="h4 mb-0">Recent Enquiries</h2>
          <Link to="/admin/enquiries" className="d-inline-flex align-items-center gap-1" style={{ fontSize: "0.86rem", color: "var(--accent-ink)" }}>
            Manage all <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>

        <div className="estora-table-wrap">
          <table className="estora-table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Residence</th>
                <th>Advisor</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {(data.recent_enquiries || []).map((enq) => (
                <tr key={enq.id}>
                  <td>
                    <div className="fw-medium">{enq.full_name}</div>
                    <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{enq.email}</div>
                  </td>
                  <td>{enq.property_title || "General Advisory"}</td>
                  <td>{enq.assigned_agent_name || "Unassigned"}</td>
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
      </div>
    </div>
  );
}

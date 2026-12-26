import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { adminService } from "../../services/estoraApi";
import EditorialBarChart from "../../components/common/EditorialBarChart";
import { formatINR, formatStatusLabel } from "../../utils/formatters";

export default function AdminAnalyticsPage() {
  useDocumentTitle("Analytics", "Database-driven ESTORA portfolio analytics and demand metrics.");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getAnalytics()
      .then((res) => setData(res))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return <div className="estora-surface p-5 text-center">Computing portfolio analytics…</div>;
  }

  const s = data.summary || {};

  return (
    <div>
      <div className="pb-4 mb-4" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
        <h1 style={{ fontSize: "clamp(2rem, 3.2vw, 2.75rem)" }}>Portfolio Analytics</h1>
        <p className="mb-0 mt-1" style={{ fontSize: "0.94rem" }}>
          Real-time inventory distribution, enquiry velocity, and engagement computed directly from the database.
        </p>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="estora-surface p-4">
            <div style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>Average Sale Valuation</div>
            <div className="font-display tabular-nums mt-2" style={{ fontSize: "2.15rem" }}>
              {formatINR(s.avg_sale_price_inr)}
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="estora-surface p-4">
            <div style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>Customer Shortlist Saves</div>
            <div className="font-display tabular-nums mt-2" style={{ fontSize: "2.15rem" }}>
              {s.total_saved ?? 0}
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="estora-surface p-4">
            <div style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>Sale vs Lease Split</div>
            <div className="font-display tabular-nums mt-2" style={{ fontSize: "2.15rem" }}>
              {s.sale_properties ?? 0} Sale / {s.rental_properties ?? 0} Lease
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4 mb-5">
        <div className="col-lg-6">
          <EditorialBarChart
            title="Properties by Status"
            subtitle="Lifecycle breakdown across all inventory"
            items={(data.distribution?.by_status || []).map((item) => ({
              label: formatStatusLabel(item.status),
              value: item.count,
            }))}
          />
        </div>

        <div className="col-lg-6">
          <EditorialBarChart
            title="Enquiries by Workflow Stage"
            subtitle="Lead status distribution"
            items={(data.distribution?.enquiries_by_status || []).map((item) => ({
              label: formatStatusLabel(item.status),
              value: item.count,
            }))}
          />
        </div>

        <div className="col-lg-6">
          <EditorialBarChart
            title="Geographic Concentration"
            subtitle="Residences registered per city"
            items={(data.distribution?.by_location || []).map((item) => ({
              label: `${item.name} (${item.available_count} available)`,
              value: item.count,
            }))}
          />
        </div>

        <div className="col-lg-6">
          <EditorialBarChart
            title="Monthly Enquiry Volume"
            subtitle="Recorded client submissions by month"
            items={(data.distribution?.monthly_enquiries || []).map((item) => ({
              label: item.month,
              value: item.count,
            }))}
          />
        </div>
      </div>

      <h2 className="h4 mb-3">Most Inspected Residences</h2>
      <div className="estora-table-wrap">
        <table className="estora-table">
          <thead>
            <tr>
              <th>Property</th>
              <th>Location</th>
              <th>Price</th>
              <th className="text-end">Dossier Views</th>
            </tr>
          </thead>
          <tbody>
            {(data.top_viewed_properties || []).map((prop) => (
              <tr key={prop.id}>
                <td>
                  <Link to={`/properties/${prop.slug}`} className="fw-medium">
                    {prop.title}
                  </Link>
                </td>
                <td>{prop.location_detail?.name}</td>
                <td className="tabular-nums">{formatINR(prop.price, { listingType: prop.listing_type })}</td>
                <td className="text-end tabular-nums fw-medium">{prop.views_count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { enquiryService, recentlyViewedService } from "../../services/estoraApi";
import PropertyEditorialCard from "../../components/property/PropertyEditorialCard";
import { formatDate, formatINR, formatStatusLabel, statusClassName } from "../../utils/formatters";

export default function CustomerDashboardPage() {
  useDocumentTitle("Client Dashboard", "ESTORA client shortlist, enquiry tracking, and recently viewed residences.");

  const user = useSelector((state) => state.auth.user);
  const savedItems = useSelector((state) => state.saved.items);
  const [enquiries, setEnquiries] = useState([]);
  const [recentViews, setRecentViews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([enquiryService.list(), recentlyViewedService.list()])
      .then(([enqRes, rvRes]) => {
        setEnquiries(enqRes.results || enqRes || []);
        setRecentViews(rvRes || []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3 pb-4 mb-4" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
        <div>
          <h1 style={{ fontSize: "clamp(2rem, 3.2vw, 2.75rem)" }}>
            Client Overview
          </h1>
          <p className="mb-0 mt-1" style={{ fontSize: "0.94rem" }}>
            {user?.profile?.city ? `Preferred Market: ${user.profile.city}` : "Manage your shortlisted estates and viewing requests."}
          </p>
        </div>
        <Link to="/properties" className="estora-btn estora-btn-primary estora-btn-sm">
          Explore Residences
          <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>

      {/* Key Client Metrics */}
      <div className="row g-3 mb-5">
        <div className="col-sm-4">
          <div className="estora-surface p-4">
            <div style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>Shortlisted Homes</div>
            <div className="font-display tabular-nums mt-2" style={{ fontSize: "2.4rem", lineHeight: 1 }}>
              {savedItems.length}
            </div>
            <Link to="/dashboard/saved" className="d-inline-flex align-items-center gap-1 mt-3" style={{ fontSize: "0.84rem", color: "var(--accent-ink)" }}>
              Review shortlist <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="col-sm-4">
          <div className="estora-surface p-4">
            <div style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>Active Enquiries</div>
            <div className="font-display tabular-nums mt-2" style={{ fontSize: "2.4rem", lineHeight: 1 }}>
              {enquiries.length}
            </div>
            <Link to="/dashboard/enquiries" className="d-inline-flex align-items-center gap-1 mt-3" style={{ fontSize: "0.84rem", color: "var(--accent-ink)" }}>
              Track status <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="col-sm-4">
          <div className="estora-surface p-4">
            <div style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>Preferred Budget Ceiling</div>
            <div className="font-display tabular-nums mt-2" style={{ fontSize: "2.1rem", lineHeight: 1.1 }}>
              {user?.profile?.preferred_max_budget
                ? formatINR(user.profile.preferred_max_budget, { listingType: user.profile.preferred_listing_type })
                : "Not Set"}
            </div>
            <Link to="/dashboard/profile" className="d-inline-flex align-items-center gap-1 mt-3" style={{ fontSize: "0.84rem", color: "var(--accent-ink)" }}>
              Update preferences <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Shortlisted Residences */}
      <section className="mb-5">
        <div className="d-flex justify-content-between align-items-baseline mb-3">
          <h2 className="h4 mb-0">Shortlisted Residences</h2>
          <Link to="/dashboard/saved" style={{ fontSize: "0.86rem", color: "var(--accent-ink)" }}>
            View all
          </Link>
        </div>

        {savedItems.length === 0 ? (
          <div className="estora-surface p-4">
            No properties shortlisted yet. Select the bookmark control on any residence to save it here.
          </div>
        ) : (
          <div className="row g-4">
            {savedItems.slice(0, 3).map((item) => (
              <div key={item.id} className="col-md-4">
                <PropertyEditorialCard property={item.property_detail} aspectRatio="4 / 3" />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent Enquiries + Recently Viewed */}
      <div className="row g-4">
        <div className="col-lg-7">
          <h2 className="h4 mb-3">Recent Enquiries</h2>
          {loading ? (
            <div className="estora-surface p-4">Loading enquiries…</div>
          ) : enquiries.length === 0 ? (
            <div className="estora-surface p-4">No enquiries logged yet.</div>
          ) : (
            <div className="estora-table-wrap">
              <table className="estora-table">
                <thead>
                  <tr>
                    <th>Residence</th>
                    <th>Status</th>
                    <th>Submitted</th>
                  </tr>
                </thead>
                <tbody>
                  {enquiries.slice(0, 5).map((enq) => (
                    <tr key={enq.id}>
                      <td>
                        {enq.property_slug ? (
                          <Link to={`/properties/${enq.property_slug}`} className="fw-medium">
                            {enq.property_title}
                          </Link>
                        ) : (
                          <span>General Advisory</span>
                        )}
                      </td>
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

        <div className="col-lg-5">
          <h2 className="h4 mb-3">Recently Viewed</h2>
          {recentViews.length === 0 ? (
            <div className="estora-surface p-4">Inspect any property dossier to build your viewing log.</div>
          ) : (
            <div className="d-flex flex-column gap-2">
              {recentViews.slice(0, 4).map((rv) => (
                <Link
                  key={rv.id}
                  to={`/properties/${rv.property_detail.slug}`}
                  className="estora-surface p-3 d-flex justify-content-between align-items-center gap-3"
                >
                  <div>
                    <div className="fw-medium">{rv.property_detail.title}</div>
                    <div style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
                      {rv.property_detail.location_detail?.name}
                    </div>
                  </div>
                  <div className="tabular-nums fw-medium" style={{ fontSize: "0.9rem" }}>
                    {formatINR(rv.property_detail.price, { listingType: rv.property_detail.listing_type })}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

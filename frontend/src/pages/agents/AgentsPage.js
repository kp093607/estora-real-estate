import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { agentService } from "../../services/estoraApi";
import AgentMonogram from "../../components/common/AgentMonogram";

export default function AgentsPage() {
  useDocumentTitle("Property Advisors", "Meet ESTORA principal advisors specializing in coastal villas, penthouses, and residential estates.");

  const [agents, setAgents] = useState([]);
  const [cityFilter, setCityFilter] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    agentService
      .list(cityFilter ? { city: cityFilter } : {})
      .then((data) => setAgents(data))
      .finally(() => setLoading(false));
  }, [cityFilter]);

  const cities = Array.from(new Set(agents.map((a) => a.office_city).filter(Boolean)));

  return (
    <div style={{ paddingTop: "calc(var(--nav-height) + 3rem)", paddingBottom: "5rem" }}>
      <div className="estora-container">
        <div className="row align-items-end g-4 pb-4 mb-5" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
          <div className="col-lg-8">
            <h1 style={{ fontSize: "clamp(2.4rem, 4.5vw, 3.8rem)" }}>
              Principal Property Advisors
            </h1>
            <p className="mt-2 mb-0">
              Licensed regional specialists guiding acquisitions, architectural due diligence, and
              private leases across India and Dubai.
            </p>
          </div>
          <div className="col-lg-4">
            <label htmlFor="agent-city-filter" className="estora-field-label">
              Filter by Office City
            </label>
            <select
              id="agent-city-filter"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="estora-select"
            >
              <option value="">All Advisory Offices</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="estora-surface p-5 text-center" style={{ color: "var(--text-muted)" }}>
            Loading advisors…
          </div>
        ) : agents.length === 0 ? (
          <div className="estora-surface p-5 text-center">No advisors match this city filter.</div>
        ) : (
          <div className="row g-5">
            {agents.map((agent) => (
              <div key={agent.id} className="col-md-6 col-lg-4">
                <article className="estora-surface p-4 h-100 d-flex flex-column justify-content-between">
                  <div>
                    <div className="mb-3">
                      <AgentMonogram agent={agent} height={240} />
                    </div>
                    <h2 className="mb-1" style={{ fontSize: "1.65rem" }}>
                      {agent.full_name}
                    </h2>
                    <div style={{ fontSize: "0.9rem", color: "var(--accent-ink)", fontWeight: 500 }}>
                      {agent.title}
                    </div>
                    <div className="mt-1 mb-3" style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
                      {agent.office_city} · {agent.experience_years} yrs experience · {agent.properties_count ?? 0} active mandates
                    </div>
                    <p style={{ fontSize: "0.92rem" }}>{agent.bio}</p>
                  </div>

                  <div className="pt-3 mt-3 d-flex justify-content-between align-items-center" style={{ borderTop: "1px solid var(--border-hairline)" }}>
                    <span style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
                      {agent.specialization}
                    </span>
                    <Link to={`/agents/${agent.id}`} className="estora-btn estora-btn-sm estora-btn-outline">
                      Profile
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

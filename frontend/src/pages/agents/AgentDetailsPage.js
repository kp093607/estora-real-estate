import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Mail, Phone, MapPin } from "lucide-react";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { agentService, propertyService } from "../../services/estoraApi";
import AgentMonogram from "../../components/common/AgentMonogram";
import PropertyEditorialCard from "../../components/property/PropertyEditorialCard";
import EnquiryForm from "../../components/forms/EnquiryForm";

export default function AgentDetailsPage() {
  const { id } = useParams();
  const [agent, setAgent] = useState(null);
  const [assignedProperties, setAssignedProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useDocumentTitle(agent ? agent.full_name : "Advisor Profile");

  useEffect(() => {
    setLoading(true);
    Promise.all([
      agentService.detail(id),
      propertyService.list({ agent: id, page_size: 12 }),
    ])
      .then(([agentData, propRes]) => {
        setAgent(agentData);
        setAssignedProperties(propRes.results || []);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="estora-container" style={{ paddingTop: "8.5rem", paddingBottom: "5rem" }}>
        <div className="estora-surface p-5 text-center">Loading advisor dossier…</div>
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="estora-container" style={{ paddingTop: "8.5rem", paddingBottom: "5rem" }}>
        <div className="estora-surface p-5 text-center">
          <h1 className="h3 mb-3">Advisor Not Found</h1>
          <Link to="/agents" className="estora-btn estora-btn-primary">
            View All Advisors
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={{ paddingTop: "calc(var(--nav-height) + 2.5rem)", paddingBottom: "5rem" }}>
      <div className="estora-container">
        <Link to="/agents" className="estora-btn estora-btn-ghost estora-btn-sm mb-4">
          <ArrowLeft size={15} aria-hidden="true" />
          All Advisors
        </Link>

        <div className="row g-5 align-items-start pb-5 mb-5" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
          <div className="col-lg-4">
            <AgentMonogram agent={agent} height={360} />
          </div>

          <div className="col-lg-8">
            <div style={{ fontSize: "0.86rem", color: "var(--accent-ink)", fontWeight: 500 }}>
              {agent.title}
            </div>
            <h1 className="mt-1 mb-3" style={{ fontSize: "clamp(2.2rem, 4vw, 3.4rem)" }}>
              {agent.full_name}
            </h1>
            <p className="mb-4" style={{ fontSize: "1.05rem", lineHeight: 1.75 }}>
              {agent.bio}
            </p>

            <div className="row g-3 estora-surface p-4 mb-4">
              <div className="col-sm-4">
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Office</div>
                <div className="d-flex align-items-center gap-2 mt-1 fw-medium">
                  <MapPin size={15} aria-hidden="true" />
                  {agent.office_city}
                </div>
              </div>
              <div className="col-sm-4">
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Experience</div>
                <div className="mt-1 fw-medium tabular-nums">{agent.experience_years} Years</div>
              </div>
              <div className="col-sm-4">
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Languages</div>
                <div className="mt-1 fw-medium">{agent.languages}</div>
              </div>
            </div>

            <div className="d-flex flex-wrap gap-3" style={{ fontSize: "0.94rem" }}>
              <a href={`mailto:${agent.email}`} className="estora-btn estora-btn-outline estora-btn-sm">
                <Mail size={15} aria-hidden="true" />
                {agent.email}
              </a>
              {agent.phone && (
                <a href={`tel:${agent.phone}`} className="estora-btn estora-btn-outline estora-btn-sm">
                  <Phone size={15} aria-hidden="true" />
                  {agent.phone}
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="row g-5">
          <div className="col-lg-7">
            <h2 className="mb-4" style={{ fontSize: "2rem" }}>
              Represented Residences ({assignedProperties.length})
            </h2>
            {assignedProperties.length === 0 ? (
              <div className="estora-surface p-4">No active mandates currently assigned.</div>
            ) : (
              <div className="row g-4">
                {assignedProperties.map((prop) => (
                  <div key={prop.id} className="col-md-6">
                    <PropertyEditorialCard property={prop} aspectRatio="4 / 3" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="col-lg-5">
            <EnquiryForm
              assignedAgentId={agent.id}
              defaultType="agent_contact"
              heading={`Consult with ${agent.first_name || agent.full_name}`}
              submitLabel="Message Advisor"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

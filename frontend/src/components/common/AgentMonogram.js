import { getInitials } from "../../utils/formatters";

export default function AgentMonogram({ agent, height = 280 }) {
  const name = agent?.full_name || "ESTORA Advisor";
  const imageUrl = agent?.profile_image_url;

  if (imageUrl) {
    return (
      <div className="estora-media-frame" style={{ height, borderRadius: "var(--radius-xs)" }}>
        <img src={imageUrl} alt={name} loading="lazy" />
      </div>
    );
  }

  return (
    <div
      style={{
        height,
        borderRadius: "var(--radius-xs)",
        backgroundColor: "var(--bg-subtle)",
        border: "1px solid var(--border-hairline)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "1.5rem",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: "0.78rem",
          color: "var(--text-muted)",
        }}
      >
        <span>{agent?.office_city || "Advisory"}</span>
        <span className="tabular-nums">
          {agent?.experience_years ? `${agent.experience_years} yrs` : "Principal"}
        </span>
      </div>

      <div
        className="font-display"
        style={{
          fontSize: "clamp(3rem, 5vw, 4.25rem)",
          fontWeight: 500,
          color: "var(--text-primary)",
          letterSpacing: "-0.02em",
          lineHeight: 1,
        }}
      >
        {getInitials(name)}
      </div>

      <div
        style={{
          borderTop: "1px solid var(--border-hairline)",
          paddingTop: "0.75rem",
          fontSize: "0.82rem",
          color: "var(--text-secondary)",
        }}
      >
        {agent?.license_number || "Licensed Real Estate Advisory"}
      </div>
    </div>
  );
}

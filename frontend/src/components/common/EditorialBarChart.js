/**
 * Lightweight, design-token-aligned horizontal bar chart for ESTORA analytics.
 */
export default function EditorialBarChart({
  title,
  subtitle,
  items = [],
  labelKey = "label",
  valueKey = "value",
  emptyMessage = "No records recorded yet.",
}) {
  const maxVal = items.reduce((max, item) => Math.max(max, Number(item[valueKey] || 0)), 0) || 1;

  return (
    <div className="estora-surface p-4 h-100">
      <div className="mb-3">
        <h3 className="h5 mb-1">{title}</h3>
        {subtitle && (
          <p className="mb-0" style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
            {subtitle}
          </p>
        )}
      </div>

      {items.length === 0 ? (
        <p className="mb-0" style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
          {emptyMessage}
        </p>
      ) : (
        <div className="d-flex flex-column gap-3">
          {items.map((item, idx) => {
            const val = Number(item[valueKey] || 0);
            const pct = Math.max(4, Math.round((val / maxVal) * 100));
            return (
              <div key={`${item[labelKey]}-${idx}`}>
                <div className="d-flex justify-content-between align-items-baseline mb-1" style={{ fontSize: "0.88rem" }}>
                  <span style={{ color: "var(--text-primary)", fontWeight: 500 }}>
                    {item[labelKey]}
                  </span>
                  <span className="tabular-nums" style={{ color: "var(--text-secondary)" }}>
                    {val}
                  </span>
                </div>
                <svg
                  width="100%"
                  height="8"
                  viewBox="0 0 100 8"
                  preserveAspectRatio="none"
                  role="img"
                  aria-label={`${item[labelKey]}: ${val}`}
                >
                  <rect x="0" y="0" width="100" height="8" rx="4" fill="var(--bg-subtle)" />
                  <rect
                    x="0"
                    y="0"
                    width={pct}
                    height="8"
                    rx="4"
                    fill={idx === 0 ? "var(--accent-ink)" : "var(--accent)"}
                  />
                </svg>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

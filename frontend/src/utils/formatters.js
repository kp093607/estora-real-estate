/**
 * Formatting helpers for Indian Rupees (₹), property dimensions, dates, and status labels.
 */

export function formatINR(value, options = {}) {
  const { listingType = "sale", compact = true } = options;
  const num = Number(value);
  if (Number.isNaN(num)) return "Price on Request";

  if (listingType === "rent") {
    return `₹${new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: 0,
    }).format(num)} / mo`;
  }

  if (compact) {
    if (num >= 10000000) {
      const cr = num / 10000000;
      return `₹${cr.toFixed(cr >= 10 ? 2 : 2)} Cr`;
    }
    if (num >= 100000) {
      const lakh = num / 100000;
      return `₹${lakh.toFixed(2)} Lakh`;
    }
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatExactINR(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatArea(sqft) {
  const num = Number(sqft);
  if (Number.isNaN(num)) return "—";
  return `${new Intl.NumberFormat("en-IN").format(num)} sq.ft`;
}

export function formatDate(dateString) {
  if (!dateString) return "—";
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatStatusLabel(status) {
  const labels = {
    available: "Available",
    reserved: "Reserved",
    sold: "Sold",
    rented: "Rented",
    off_market: "Off Market",
    pending: "Pending",
    in_review: "In Review",
    contacted: "Contacted",
    scheduled: "Viewing Scheduled",
    closed: "Closed",
  };
  return labels[status] || status || "—";
}

export function statusClassName(status) {
  if (status === "available" || status === "scheduled") return "estora-status-available";
  if (status === "reserved" || status === "in_review" || status === "contacted" || status === "pending") {
    return "estora-status-reserved";
  }
  if (status === "sold" || status === "rented" || status === "closed") return "estora-status-sold";
  return "estora-status-neutral";
}

export function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "ES";
}

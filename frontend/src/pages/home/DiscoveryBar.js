import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Search } from "lucide-react";

const BUDGET_PRESETS = [
  { label: "Any Budget", min: "", max: "" },
  { label: "Up to ₹8 Cr", min: "", max: "80000000" },
  { label: "₹8 Cr – ₹20 Cr", min: "80000000", max: "200000000" },
  { label: "₹20 Cr+", min: "200000000", max: "" },
  { label: "Lease up to ₹5L/mo", min: "", max: "500000" },
];

export default function DiscoveryBar() {
  const navigate = useNavigate();
  const locations = useSelector((state) => state.properties.locations);
  const categories = useSelector((state) => state.properties.categories);

  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");
  const [listingType, setListingType] = useState("");
  const [budgetIndex, setBudgetIndex] = useState("0");
  const [bedrooms, setBedrooms] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location) params.set("location", location);
    if (category) params.set("category", category);
    if (listingType) params.set("listing_type", listingType);
    if (bedrooms) params.set("bedrooms", bedrooms);

    const budget = BUDGET_PRESETS[Number(budgetIndex)];
    if (budget?.min) params.set("min_price", budget.min);
    if (budget?.max) params.set("max_price", budget.max);

    const qs = params.toString();
    navigate(qs ? `/properties?${qs}` : "/properties");
  };

  return (
    <section
      id="property-discovery"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderBottom: "1px solid var(--border-hairline)",
        paddingTop: "2.25rem",
        paddingBottom: "2.5rem",
      }}
    >
      <div className="estora-container">
        <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-2 mb-3">
          <h2 style={{ fontSize: "clamp(1.5rem, 2.4vw, 2rem)", margin: 0 }}>
            Search Curated Residences
          </h2>
          <span style={{ fontSize: "0.86rem", color: "var(--text-muted)" }}>
            Direct search across live ESTORA holdings
          </span>
        </div>

        <form onSubmit={handleSubmit} className="row g-3 align-items-end">
          <div className="col-12 col-md-6 col-xl-3">
            <label htmlFor="disc-location" className="estora-field-label">
              City or Corridor
            </label>
            <select
              id="disc-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="estora-select"
            >
              <option value="">All Locations</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.slug}>
                  {loc.name}, {loc.country}
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-6 col-xl-2">
            <label htmlFor="disc-category" className="estora-field-label">
              Property Type
            </label>
            <select
              id="disc-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="estora-select"
            >
              <option value="">All Types</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="col-6 col-md-4 col-xl-2">
            <label htmlFor="disc-mode" className="estora-field-label">
              Acquisition
            </label>
            <select
              id="disc-mode"
              value={listingType}
              onChange={(e) => setListingType(e.target.value)}
              className="estora-select"
            >
              <option value="">Buy or Lease</option>
              <option value="sale">For Sale</option>
              <option value="rent">For Rent</option>
            </select>
          </div>

          <div className="col-6 col-md-4 col-xl-2">
            <label htmlFor="disc-budget" className="estora-field-label">
              Price Range
            </label>
            <select
              id="disc-budget"
              value={budgetIndex}
              onChange={(e) => setBudgetIndex(e.target.value)}
              className="estora-select"
            >
              {BUDGET_PRESETS.map((preset, idx) => (
                <option key={preset.label} value={String(idx)}>
                  {preset.label}
                </option>
              ))}
            </select>
          </div>

          <div className="col-6 col-md-4 col-xl-1">
            <label htmlFor="disc-beds" className="estora-field-label">
              Beds
            </label>
            <select
              id="disc-beds"
              value={bedrooms}
              onChange={(e) => setBedrooms(e.target.value)}
              className="estora-select"
            >
              <option value="">Any</option>
              <option value="2">2+</option>
              <option value="3">3+</option>
              <option value="4">4+</option>
              <option value="5">5+</option>
            </select>
          </div>

          <div className="col-6 col-md-12 col-xl-2">
            <button type="submit" className="estora-btn estora-btn-primary w-100">
              <Search size={15} aria-hidden="true" />
              Find Homes
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

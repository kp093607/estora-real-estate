import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { LayoutGrid, List, SlidersHorizontal, X } from "lucide-react";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { fetchProperties } from "../../store/slices/propertiesSlice";
import PropertyEditorialCard from "../../components/property/PropertyEditorialCard";
import PropertyListRow from "../../components/property/PropertyListRow";

const EMPTY_FILTERS = {
  search: "",
  location: "",
  category: "",
  listing_type: "",
  status: "",
  min_price: "",
  max_price: "",
  bedrooms: "",
  bathrooms: "",
  min_area: "",
  max_area: "",
  ordering: "-is_featured",
  page: "1",
};

export default function PropertiesPage() {
  useDocumentTitle("Properties", "Explore architectural villas, apartments, penthouses, and waterfront homes across India and Dubai.");

  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const [viewMode, setViewMode] = useState("grid");
  const [showAdvanced, setShowAdvanced] = useState(false);

  const { items, pagination, loading, error, locations, categories } = useSelector(
    (state) => state.properties
  );

  const filters = useMemo(() => {
    const current = { ...EMPTY_FILTERS };
    Object.keys(EMPTY_FILTERS).forEach((key) => {
      const val = searchParams.get(key);
      if (val !== null) current[key] = val;
    });
    return current;
  }, [searchParams]);

  useEffect(() => {
    const query = {};
    Object.entries(filters).forEach(([key, val]) => {
      if (val) query[key] = val;
    });
    dispatch(fetchProperties(query));
  }, [dispatch, filters]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== "page") {
      next.set("page", "1");
    }
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setSearchParams({});
  };

  const activeChips = Object.entries(filters).filter(
    ([key, val]) => val && key !== "ordering" && key !== "page"
  );

  return (
    <div style={{ paddingTop: "calc(var(--nav-height) + 3rem)", paddingBottom: "5rem" }}>
      <div className="estora-container">
        {/* Header */}
        <div className="row align-items-end g-4 pb-4 mb-4" style={{ borderBottom: "1px solid var(--border-hairline)" }}>
          <div className="col-lg-8">
            <h1 style={{ fontSize: "clamp(2.4rem, 4.5vw, 3.8rem)" }}>
              Architectural Residences
            </h1>
            <p className="mb-0 mt-2">
              Explore live ESTORA holdings. All sample properties are labeled as demonstration
              listings until verified.
            </p>
          </div>
          <div className="col-lg-4 d-flex justify-content-lg-end align-items-center gap-2">
            <span className="tabular-nums me-2" style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
              {pagination.count} {pagination.count === 1 ? "residence" : "residences"}
            </span>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
              className={`estora-btn estora-btn-sm ${viewMode === "grid" ? "estora-btn-primary" : "estora-btn-outline"}`}
            >
              <LayoutGrid size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              aria-pressed={viewMode === "list"}
              className={`estora-btn estora-btn-sm ${viewMode === "list" ? "estora-btn-primary" : "estora-btn-outline"}`}
            >
              <List size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="estora-surface p-3 p-md-4 mb-4">
          <div className="row g-3 align-items-end">
            <div className="col-md-6 col-lg-3">
              <label htmlFor="prop-search" className="estora-field-label">
                Keyword or Neighborhood
              </label>
              <input
                id="prop-search"
                type="search"
                value={filters.search}
                onChange={(e) => updateFilter("search", e.target.value)}
                placeholder="Boat Club, Worli, travertine…"
                className="estora-input"
              />
            </div>

            <div className="col-6 col-md-3 col-lg-2">
              <label htmlFor="prop-location" className="estora-field-label">
                Location
              </label>
              <select
                id="prop-location"
                value={filters.location}
                onChange={(e) => updateFilter("location", e.target.value)}
                className="estora-select"
              >
                <option value="">All Cities</option>
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.slug}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-6 col-md-3 col-lg-2">
              <label htmlFor="prop-category" className="estora-field-label">
                Property Type
              </label>
              <select
                id="prop-category"
                value={filters.category}
                onChange={(e) => updateFilter("category", e.target.value)}
                className="estora-select"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-6 col-md-4 col-lg-2">
              <label htmlFor="prop-listing-type" className="estora-field-label">
                Sale / Rent
              </label>
              <select
                id="prop-listing-type"
                value={filters.listing_type}
                onChange={(e) => updateFilter("listing_type", e.target.value)}
                className="estora-select"
              >
                <option value="">Buy &amp; Rent</option>
                <option value="sale">For Sale</option>
                <option value="rent">For Rent</option>
              </select>
            </div>

            <div className="col-6 col-md-4 col-lg-2">
              <label htmlFor="prop-ordering" className="estora-field-label">
                Sort By
              </label>
              <select
                id="prop-ordering"
                value={filters.ordering}
                onChange={(e) => updateFilter("ordering", e.target.value)}
                className="estora-select"
              >
                <option value="-is_featured">Featured First</option>
                <option value="-created_at">Newest Listed</option>
                <option value="price">Price: Low to High</option>
                <option value="-price">Price: High to Low</option>
                <option value="-area_sqft">Largest Area</option>
              </select>
            </div>

            <div className="col-md-4 col-lg-1 d-grid">
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className={`estora-btn ${showAdvanced ? "estora-btn-primary" : "estora-btn-outline"}`}
                aria-expanded={showAdvanced}
                aria-label="Toggle advanced filters"
              >
                <SlidersHorizontal size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          {showAdvanced && (
            <div className="row g-3 pt-3 mt-3" style={{ borderTop: "1px solid var(--border-hairline)" }}>
              <div className="col-6 col-md-3 col-lg-2">
                <label htmlFor="prop-min-price" className="estora-field-label">
                  Min Price (₹)
                </label>
                <input
                  id="prop-min-price"
                  type="number"
                  min="0"
                  value={filters.min_price}
                  onChange={(e) => updateFilter("min_price", e.target.value)}
                  placeholder="50000000"
                  className="estora-input tabular-nums"
                />
              </div>

              <div className="col-6 col-md-3 col-lg-2">
                <label htmlFor="prop-max-price" className="estora-field-label">
                  Max Price (₹)
                </label>
                <input
                  id="prop-max-price"
                  type="number"
                  min="0"
                  value={filters.max_price}
                  onChange={(e) => updateFilter("max_price", e.target.value)}
                  placeholder="450000000"
                  className="estora-input tabular-nums"
                />
              </div>

              <div className="col-6 col-md-2">
                <label htmlFor="prop-beds" className="estora-field-label">
                  Min Bedrooms
                </label>
                <select
                  id="prop-beds"
                  value={filters.bedrooms}
                  onChange={(e) => updateFilter("bedrooms", e.target.value)}
                  className="estora-select"
                >
                  <option value="">Any</option>
                  <option value="2">2+ Bedrooms</option>
                  <option value="3">3+ Bedrooms</option>
                  <option value="4">4+ Bedrooms</option>
                  <option value="5">5+ Bedrooms</option>
                </select>
              </div>

              <div className="col-6 col-md-2">
                <label htmlFor="prop-baths" className="estora-field-label">
                  Min Bathrooms
                </label>
                <select
                  id="prop-baths"
                  value={filters.bathrooms}
                  onChange={(e) => updateFilter("bathrooms", e.target.value)}
                  className="estora-select"
                >
                  <option value="">Any</option>
                  <option value="2">2+ Bathrooms</option>
                  <option value="3">3+ Bathrooms</option>
                  <option value="4">4+ Bathrooms</option>
                  <option value="5">5+ Bathrooms</option>
                </select>
              </div>

              <div className="col-6 col-md-2">
                <label htmlFor="prop-area" className="estora-field-label">
                  Min Area (sq.ft)
                </label>
                <input
                  id="prop-area"
                  type="number"
                  min="0"
                  value={filters.min_area}
                  onChange={(e) => updateFilter("min_area", e.target.value)}
                  placeholder="3000"
                  className="estora-input tabular-nums"
                />
              </div>

              <div className="col-6 col-md-2">
                <label htmlFor="prop-status" className="estora-field-label">
                  Availability
                </label>
                <select
                  id="prop-status"
                  value={filters.status}
                  onChange={(e) => updateFilter("status", e.target.value)}
                  className="estora-select"
                >
                  <option value="">All Statuses</option>
                  <option value="available">Available</option>
                  <option value="reserved">Reserved</option>
                  <option value="sold">Sold</option>
                  <option value="rented">Rented</option>
                </select>
              </div>
            </div>
          )}

          {activeChips.length > 0 && (
            <div className="d-flex flex-wrap align-items-center gap-2 pt-3 mt-3" style={{ borderTop: "1px solid var(--border-hairline)" }}>
              {activeChips.map(([key, val]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => updateFilter(key, "")}
                  className="estora-status-chip estora-status-neutral border-0"
                  style={{ cursor: "pointer" }}
                >
                  <span>
                    {key.replace("_", " ")}: {val}
                  </span>
                  <X size={13} aria-hidden="true" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearAllFilters}
                className="estora-btn estora-btn-ghost estora-btn-sm"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>

        {/* States & Listings */}
        {loading && (
          <div className="row g-4">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="col-md-6 col-lg-4">
                <div className="estora-surface p-3" style={{ height: 340, opacity: 0.6 }}>
                  <div style={{ height: 220, backgroundColor: "var(--bg-subtle)", borderRadius: "var(--radius-xs)" }} />
                  <div className="mt-3" style={{ height: 20, width: "70%", backgroundColor: "var(--bg-subtle)" }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="estora-surface p-5 text-center" role="alert">
            <h2 className="h4 mb-2">Unable to Retrieve Listings</h2>
            <p className="mx-auto mb-3">{error}</p>
            <button
              type="button"
              onClick={() => dispatch(fetchProperties(filters))}
              className="estora-btn estora-btn-primary estora-btn-sm"
            >
              Retry Query
            </button>
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="estora-surface p-5 text-center">
            <h2 className="h3 mb-2">No Residences Match These Criteria</h2>
            <p className="mx-auto mb-4">
              Broaden your budget, bedroom threshold, or city selection to inspect all curated homes.
            </p>
            <button type="button" onClick={clearAllFilters} className="estora-btn estora-btn-primary">
              Reset Filters
            </button>
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <>
            {viewMode === "grid" ? (
              <div className="row g-5">
                {items.map((prop) => (
                  <div key={prop.id} className="col-md-6 col-lg-4">
                    <PropertyEditorialCard property={prop} aspectRatio="4 / 3" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="d-flex flex-column gap-4">
                {items.map((prop) => (
                  <PropertyListRow key={prop.id} property={prop} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {pagination.total_pages > 1 && (
              <nav className="d-flex justify-content-center align-items-center gap-2 mt-5" aria-label="Property pages">
                <button
                  type="button"
                  disabled={pagination.current_page <= 1}
                  onClick={() => updateFilter("page", String(pagination.current_page - 1))}
                  className="estora-btn estora-btn-outline estora-btn-sm"
                >
                  Previous
                </button>
                <span className="tabular-nums px-3" style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                  Page {pagination.current_page} of {pagination.total_pages}
                </span>
                <button
                  type="button"
                  disabled={pagination.current_page >= pagination.total_pages}
                  onClick={() => updateFilter("page", String(pagination.current_page + 1))}
                  className="estora-btn estora-btn-outline estora-btn-sm"
                >
                  Next
                </button>
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
}

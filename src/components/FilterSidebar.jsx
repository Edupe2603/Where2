const CATEGORIES = [
  { id: "cafe", label: "☕ Cafes & Brunch" },
  { id: "movie_theater", label: "🎬 Cinemas" },
  { id: "bowling_alley", label: "🎳 Bowling & Groups" },
  { id: "amusement_center", label: "🕹️ Arcades & Games" },
  { id: "park", label: "🌳 Parks & Outdoors" },
  { id: "restaurant", label: "🍽️ Restaurants" },
];

export default function FilterSidebar({
  filters,
  onChangeFilter,
  onUseMyLocation,
  locating,
}) {
  return (
    <div className="filters-box">
      <div className="brand-row">
        <h1>Where2</h1>
        <button
          type="button"
          className="btn-geo"
          onClick={onUseMyLocation}
          disabled={locating}
          title="Center on my current location"
        >
          {locating ? "Locating..." : "📍 Near me"}
        </button>
      </div>

      <input
        type="search"
        placeholder="Search for a plan (e.g. escape room, karaoke, tacos)..."
        value={filters.textQuery}
        onChange={(e) => onChangeFilter("textQuery", e.target.value)}
        className="search-input"
      />

      <div className="category-pills">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`pill ${filters.category === cat.id && !filters.textQuery ? "active" : ""}`}
            onClick={() => {
              onChangeFilter("textQuery", "");
              onChangeFilter("category", cat.id);
            }}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="filter-grid">
        <label>
          Search radius: <strong>{(filters.radius / 1000).toFixed(0)} km</strong>
          <input
            type="range"
            min="1000"
            max="25000"
            step="1000"
            value={filters.radius}
            onChange={(e) => onChangeFilter("radius", Number(e.target.value))}
          />
        </label>

        <label>
          Minimum rating
          <select
            value={filters.minRating}
            onChange={(e) => onChangeFilter("minRating", Number(e.target.value))}
          >
            <option value={0}>Any rating</option>
            <option value={3.5}>3.5+ ⭐</option>
            <option value={4.0}>4.0+ ⭐</option>
            <option value={4.5}>4.5+ ⭐</option>
          </select>
        </label>
      </div>

      <label className="checkbox-row">
        <input
          type="checkbox"
          checked={filters.onlyOpenNow}
          onChange={(e) => onChangeFilter("onlyOpenNow", e.target.checked)}
        />
        Show only places open now
      </label>
    </div>
  );
}
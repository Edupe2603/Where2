const PRICE_MAP = {
  FREE: "Free",
  INEXPENSIVE: "$",
  MODERATE: "$$",
  EXPENSIVE: "$$$",
  VERY_EXPENSIVE: "$$$$",
};

export default function PlaceCard({ place, isSelected, onSelect }) {
  const photoUrl = place.photos?.[0]?.getURI({ maxWidth: 400 });
  const isOpen = place.regularOpeningHours?.openNow;

  return (
    <article
      onClick={() => onSelect(place)}
      className={`place-card ${isSelected ? "selected" : ""}`}
    >
      {photoUrl ? (
        <img src={photoUrl} alt={place.displayName} className="place-thumb" loading="lazy" />
      ) : (
        <div className="place-thumb placeholder">No photo</div>
      )}

      <div className="place-info">
        <div className="place-header">
          <h3>{place.displayName}</h3>
          {place.priceLevel && (
            <span className="badge-price">{PRICE_MAP[place.priceLevel] || ""}</span>
          )}
        </div>

        <p className="place-address">{place.formattedAddress}</p>

        <div className="place-meta">
          <span>
            ⭐ {place.rating ? place.rating.toFixed(1) : "New"}{" "}
            {place.userRatingCount ? `(${place.userRatingCount})` : ""}
          </span>

          {typeof isOpen === "boolean" && (
            <span className={`status ${isOpen ? "open" : "closed"}`}>
              {isOpen ? "Open" : "Closed"}
            </span>
          )}
        </div>

        {place.googleMapsURI && (
          <a
            href={place.googleMapsURI}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="maps-link"
          >
            Get directions ↗
          </a>
        )}
      </div>
    </article>
  );
}
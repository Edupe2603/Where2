import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";
import LeafletMap from "./components/LeafletMap";
import {
  PLACE_CATEGORIES,
  PLACE_CATEGORY_GROUPS,
} from "./data/placeCategories";
import {
  calculateDistanceKm,
  geocodeCity,
  searchNearbyPlaces,
} from "./services/places0sm";
import { searchSeatGeekEvents } from "./services/seatgeekEvents";
import {
  createCommunityEvent,
  getCommunityEvents,
} from "./services/communityEvents";
import {
  loadItinerary,
  loadSavedPlans,
  saveItinerary,
  saveSavedPlans,
} from "./services/planStorage";
import {
  loadFavoriteCategories,
  saveFavoriteCategories,
} from "./services/categoryFavorites";

const DEFAULT_CENTER = { lat: 33.9887, lng: -83.8968 };

const KIND_STYLE = {
  place: {
    badge: "📍 PLACE",
    bg: "#dbeafe",
    color: "#1e40af",
    border: "#e5e7eb",
    cardBg: "#ffffff",
  },
  seatgeek: {
    badge: "🎟️ SEATGEEK",
    bg: "#ede9fe",
    color: "#5b21b6",
    border: "#c4b5fd",
    cardBg: "#faf5ff",
  },
  community: {
    badge: "👥 COMMUNITY",
    bg: "#ffedd5",
    color: "#9a3412",
    border: "#fdba74",
    cardBg: "#fffaf5",
  },
};

function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getSeatGeekDateRange(filter, selectedDate) {
  if (filter === "day") {
    return selectedDate
      ? { start: selectedDate, end: selectedDate }
      : null;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (filter === "weekend") {
    const daysUntilSaturday = (6 - today.getDay() + 7) % 7;
    const saturday = new Date(today);
    saturday.setDate(today.getDate() + daysUntilSaturday);
    const sunday = new Date(saturday);
    sunday.setDate(saturday.getDate() + 1);
    return {
      start: formatLocalDate(saturday),
      end: formatLocalDate(sunday),
    };
  }

  const numberOfDays = {
    next7: 7,
    next14: 14,
    next30: 30,
  }[filter];
  if (!numberOfDays) return null;

  const endDate = new Date(today);
  endDate.setDate(today.getDate() + numberOfDays - 1);
  return {
    start: formatLocalDate(today),
    end: formatLocalDate(endDate),
  };
}

function ResultSkeletons({ count = 3 }) {
  return (
    <div className="loading-list" role="status">
      <span className="sr-only">Loading results</span>
      {Array.from({ length: count }, (_, index) => (
        <div className="result-skeleton" aria-hidden="true" key={index}>
          <span className="skeleton-line skeleton-badge" />
          <span className="skeleton-line skeleton-title" />
          <span className="skeleton-line skeleton-copy" />
          <span className="skeleton-line skeleton-actions" />
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [center, setCenter] = useState(DEFAULT_CENTER);
  const [kindFilter, setKindFilter] = useState("all");
  const [category, setCategory] = useState("cafe");
  const [radius, setRadius] = useState(5000);
  const [maxDistanceKm, setMaxDistanceKm] = useState(5);
  const [searchText, setSearchText] = useState("");
  const [cityQuery, setCityQuery] = useState("");
  const [cityLabel, setCityLabel] = useState("");
  const [citySearchLoading, setCitySearchLoading] = useState(false);
  const [citySearchError, setCitySearchError] = useState("");
  const [locating, setLocating] = useState(false);
  const [seatGeekDateFilter, setSeatGeekDateFilter] = useState("all");
  const [seatGeekSelectedDate, setSeatGeekSelectedDate] = useState("");
  const seatGeekDateRange = useMemo(
    () => getSeatGeekDateRange(seatGeekDateFilter, seatGeekSelectedDate),
    [seatGeekDateFilter, seatGeekSelectedDate],
  );

  const [places, setPlaces] = useState([]);
  const [sgEvents, setSgEvents] = useState([]);
  const [communityEvents, setCommunityEvents] = useState([]);
  const [discardedEventIds, setDiscardedEventIds] = useState(() => new Set());
  const [refreshKey, setRefreshKey] = useState(0);
  const [initialPlanState] = useState(() => {
    try {
      return {
        savedPlans: loadSavedPlans(),
        itinerary: loadItinerary(),
        favoriteCategoryIds: loadFavoriteCategories(),
        error: "",
      };
    } catch (loadError) {
      return {
        savedPlans: [],
        itinerary: [],
        favoriteCategoryIds: [],
        error: loadError.message,
      };
    }
  });
  const [savedPlans, setSavedPlans] = useState(initialPlanState.savedPlans);
  const [itinerary, setItinerary] = useState(initialPlanState.itinerary);
  const [favoriteCategoryIds, setFavoriteCategoryIds] = useState(
    initialPlanState.favoriteCategoryIds,
  );
  const [selectedItem, setSelectedItem] = useState(null);
  const [pendingDiscard, setPendingDiscard] = useState(null);
  const discardDialogRef = useRef(null);
  const [placesLoading, setPlacesLoading] = useState(false);
  const [seatGeekLoading, setSeatGeekLoading] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [placesError, setPlacesError] = useState("");
  const [seatGeekError, setSeatGeekError] = useState("");
  const loading = placesLoading || seatGeekLoading;
  const [planError, setPlanError] = useState(initialPlanState.error);

  // Create community events by selecting a point on the map.
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [pickedCoords, setPickedCoords] = useState(DEFAULT_CENTER);
  const [newEvent, setNewEvent] = useState({
    name: "",
    scheduleText: "",
    address: "",
  });

  // Keep the distance filter in sync with the search radius.
  const handleRadiusChange = (newRadiusMeters) => {
    setRadius(newRadiusMeters);
    setMaxDistanceKm(newRadiusMeters / 1000);
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setLocationError("Your browser does not support geolocation.");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCenter(coords);
        setPickedCoords(coords);
        setCityLabel("");
        setCitySearchError("");
        setLocationError("");
        setLocating(false);
      },
      () => {
        setLocationError("Could not get your location.");
        setLocating(false);
      }
    );
  };

  const handleCitySearch = async (e) => {
    e.preventDefault();
    setCitySearchLoading(true);
    setCitySearchError("");

    try {
      const result = await geocodeCity(cityQuery);
      setCenter(result.center);
      setPickedCoords(result.center);
      setCityLabel(result.displayName);
      setLocationError("");
      setSelectedItem(null);
      setKindFilter("all");
    } catch (searchError) {
      setCitySearchError(searchError.message);
    } finally {
      setCitySearchLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    async function loadPlaces() {
      setPlacesLoading(true);
      setPlacesError("");
      setSelectedItem(null);

      try {
        const localList = getCommunityEvents({ center, radiusMeters: radius });
        if (active) setCommunityEvents(localList);

        const foundPlaces = await searchNearbyPlaces({
          center,
          radius,
          category,
          categories: favoriteCategoryIds,
        });
        if (!active) return;

        setPlaces(foundPlaces.map((place) => ({ ...place, kind: "place" })));
      } catch (loadError) {
        if (active) {
          setPlacesError(loadError.message || "Could not load places.");
        }
      } finally {
        if (active) setPlacesLoading(false);
      }
    }

    loadPlaces();
    return () => {
      active = false;
    };
  }, [
    center,
    radius,
    category,
    favoriteCategoryIds,
    refreshKey,
  ]);

  useEffect(() => {
    let active = true;

    async function loadSeatGeekEvents() {
      setSeatGeekLoading(true);
      setSeatGeekError("");
      setSelectedItem(null);

      try {
        const events = await searchSeatGeekEvents({
          center,
          radiusMeters: radius,
          keyword: searchText,
          dateRange: seatGeekDateRange,
        });
        if (active) setSgEvents(events);
      } catch (loadError) {
        if (active) {
          setSeatGeekError(loadError.message || "Could not load SeatGeek events.");
        }
      } finally {
        if (active) setSeatGeekLoading(false);
      }
    }

    loadSeatGeekEvents();
    return () => {
      active = false;
    };
  }, [
    center,
    radius,
    searchText,
    refreshKey,
    seatGeekDateFilter,
    seatGeekSelectedDate,
    seatGeekDateRange,
  ]);

  const filteredItems = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const all = [...places, ...sgEvents, ...communityEvents];
    const sourceFilter =
      kindFilter === "saved" || kindFilter === "itinerary"
        ? "all"
        : kindFilter;

    return all
      .filter((item) => {
        if (
          item.kind === "seatgeek" &&
          seatGeekDateFilter === "day" &&
          !seatGeekSelectedDate
        ) {
          return false;
        }
        if (
          item.kind === "seatgeek" &&
          seatGeekDateRange &&
          (!item.eventDate ||
            item.eventDate < seatGeekDateRange.start ||
            item.eventDate > seatGeekDateRange.end)
        ) {
          return false;
        }
        if (
          (item.kind === "community" || item.kind === "seatgeek") &&
          discardedEventIds.has(item.id)
        ) {
          return false;
        }
        if (sourceFilter !== "all" && item.kind !== sourceFilter) return false;
        const matchesText =
          !q ||
          item.name.toLowerCase().includes(q) ||
          item.address.toLowerCase().includes(q);
        const matchesDistance = item.distanceKm <= Number(maxDistanceKm);
        return matchesText && matchesDistance;
      })
      .sort((a, b) => {
        const priorityA = favoriteCategoryIds.indexOf(a.categoryId);
        const priorityB = favoriteCategoryIds.indexOf(b.categoryId);
        const rankedA = priorityA === -1 ? Number.POSITIVE_INFINITY : priorityA;
        const rankedB = priorityB === -1 ? Number.POSITIVE_INFINITY : priorityB;

        if (rankedA !== rankedB) return rankedA - rankedB;
        return a.distanceKm - b.distanceKm;
      });
  }, [
    places,
    sgEvents,
    communityEvents,
    kindFilter,
    searchText,
    maxDistanceKm,
    discardedEventIds,
    favoriteCategoryIds,
    seatGeekDateFilter,
    seatGeekSelectedDate,
    seatGeekDateRange,
  ]);

  const visibleItems = useMemo(() => {
    if (kindFilter === "saved") return savedPlans;
    if (kindFilter === "itinerary") return itinerary;
    return filteredItems;
  }, [kindFilter, savedPlans, itinerary, filteredItems]);

  const favoriteCategoryOptions = favoriteCategoryIds
    .map((id) => PLACE_CATEGORIES.find((option) => option.id === id))
    .filter(Boolean);
  const isCurrentCategoryFavorite = favoriteCategoryIds.includes(category);

  const itineraryLegs = useMemo(
    () =>
      itinerary.map((item, index) => ({
        item,
        distanceKm: calculateDistanceKm(
          index === 0 ? center : itinerary[index - 1],
          item,
        ),
      })),
    [itinerary, center],
  );
  const itineraryDistanceKm = itineraryLegs.reduce(
    (total, leg) => total + leg.distanceKm,
    0,
  );

  const handleCreateEvent = (e) => {
    e.preventDefault();
    if (!newEvent.name.trim()) return;

    createCommunityEvent({
      ...newEvent,
      lat: pickedCoords.lat,
      lng: pickedCoords.lng,
    });

    setCommunityEvents(getCommunityEvents({ center, radiusMeters: radius }));
    setNewEvent({ name: "", scheduleText: "", address: "" });
    setShowCreateForm(false);
  };

  const handleDiscardEvent = (e, item) => {
    e.stopPropagation();
    setPendingDiscard(item);
  };

  const handleConfirmDiscard = () => {
    if (!pendingDiscard) return;
    const item = pendingDiscard;
    setDiscardedEventIds((current) => new Set(current).add(item.id));
    if (selectedItem?.id === item.id) setSelectedItem(null);
    setPendingDiscard(null);
  };

  useEffect(() => {
    if (!pendingDiscard) return undefined;

    const previouslyFocused = document.activeElement;
    const dialog = discardDialogRef.current;
    dialog?.querySelector("button")?.focus();

    const handleDialogKeyDown = (event) => {
      if (event.key === "Escape") {
        setPendingDiscard(null);
        return;
      }

      if (event.key !== "Tab" || !dialog) return;
      const buttons = dialog.querySelectorAll("button:not(:disabled)");
      const firstButton = buttons[0];
      const lastButton = buttons[buttons.length - 1];

      if (event.shiftKey && document.activeElement === firstButton) {
        event.preventDefault();
        lastButton?.focus();
      } else if (!event.shiftKey && document.activeElement === lastButton) {
        event.preventDefault();
        firstButton?.focus();
      }
    };

    document.addEventListener("keydown", handleDialogKeyDown);
    return () => {
      document.removeEventListener("keydown", handleDialogKeyDown);
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [pendingDiscard]);

  const handleRegenerateList = () => {
    setDiscardedEventIds(new Set());
    setSelectedItem(null);
    setRefreshKey((current) => current + 1);
  };

  const handleToggleSavedPlan = (item) => {
    const isSaved = savedPlans.some((saved) => saved.id === item.id);
    const nextPlans = isSaved
      ? savedPlans.filter((saved) => saved.id !== item.id)
      : [...savedPlans, item];

    try {
      saveSavedPlans(nextPlans);
      setSavedPlans(nextPlans);
      setPlanError("");
    } catch (saveError) {
      setPlanError(saveError.message);
    }
  };

  const handleToggleItinerary = (item) => {
    const isAdded = itinerary.some((stop) => stop.id === item.id);
    const nextItinerary = isAdded
      ? itinerary.filter((stop) => stop.id !== item.id)
      : [...itinerary, item];

    try {
      saveItinerary(nextItinerary);
      setItinerary(nextItinerary);
      setPlanError("");
    } catch (saveError) {
      setPlanError(saveError.message);
    }
  };

  const handleToggleFavoriteCategory = () => {
    const isFavorite = favoriteCategoryIds.includes(category);
    const nextFavorites = isFavorite
      ? favoriteCategoryIds.filter((favorite) => favorite !== category)
      : [...favoriteCategoryIds, category];

    try {
      saveFavoriteCategories(nextFavorites);
      setFavoriteCategoryIds(nextFavorites);
      setPlanError("");
    } catch (saveError) {
      setPlanError(saveError.message);
    }
  };

  const handleMoveItineraryStop = (index, offset) => {
    const newIndex = index + offset;
    if (newIndex < 0 || newIndex >= itinerary.length) return;

    const nextItinerary = [...itinerary];
    [nextItinerary[index], nextItinerary[newIndex]] = [
      nextItinerary[newIndex],
      nextItinerary[index],
    ];

    try {
      saveItinerary(nextItinerary);
      setItinerary(nextItinerary);
      setPlanError("");
    } catch (saveError) {
      setPlanError(saveError.message);
    }
  };

  const handleClearItinerary = () => {
    try {
      saveItinerary([]);
      setItinerary([]);
      setPlanError("");
    } catch (saveError) {
      setPlanError(saveError.message);
    }
  };

  const handleShareItinerary = () => {
    if (itineraryLegs.length === 0) return;

    const lines = [
      "Itinerary of the day",
      ...itineraryLegs.flatMap(({ item, distanceKm }, index) => {
        const locationUrl =
          item.url ||
          item.website ||
          `https://www.openstreetmap.org/?mlat=${item.lat}&mlon=${item.lng}#map=16/${item.lat}/${item.lng}`;

        return [
          `${index + 1}. ${item.name}`,
          `   ${item.scheduleLabel || item.openingHours || "Hours not listed"}`,
          `   ${distanceKm.toFixed(1)} km from ${
            index === 0 ? "the starting point" : `stop ${index}`
          }`,
          `   ${item.address}`,
          `   ${locationUrl}`,
        ];
      }),
      `Estimated total distance: ${itineraryDistanceKm.toFixed(1)} km (straight line).`,
    ];
    const shareUrl = `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(shareUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-content">
          <header className="brand-header">
            <a className="brand" href="/" aria-label="Where2 home">
              <span className="brand-mark" aria-hidden="true">W</span>
              <span>
                <strong>Where2</strong>
                <small>Find your next plan</small>
              </span>
            </a>
          </header>

          <form className="city-search" onSubmit={handleCitySearch}>
            <label htmlFor="city-search">Explore by city</label>
            <div className="input-with-button">
              <input
                id="city-search"
                type="search"
                value={cityQuery}
                onChange={(e) => {
                  setCityQuery(e.target.value);
                  setCitySearchError("");
                }}
                placeholder="City, state, or country"
              />
              <button className="button button-primary" type="submit" disabled={citySearchLoading}>
                {citySearchLoading ? (
                  <>
                    <span className="loading-spinner" aria-hidden="true" />
                    Searching
                  </>
                ) : "Search"}
              </button>
            </div>
            {cityLabel && <small className="helper-text">Map centered on: {cityLabel}</small>}
            {citySearchError && <p className="message message-error" role="alert">{citySearchError}</p>}
          </form>

          <div className="primary-actions">
            <button
              type="button"
              className="button button-secondary"
              onClick={handleLocateMe}
              disabled={locating}
            >
              {locating ? (
                <>
                  <span className="loading-spinner" aria-hidden="true" />
                  Finding location
                </>
              ) : (
                <><span aria-hidden="true">◎</span> Near me</>
              )}
            </button>
            <button
              type="button"
              className="button button-primary"
              onClick={() => {
                setPickedCoords(center);
                setShowCreateForm((prev) => !prev);
              }}
            >
              {showCreateForm ? "Close" : "+ Create event"}
            </button>
          </div>

          {showCreateForm && (
            <form className="event-form" onSubmit={handleCreateEvent}>
              <div>
                <strong>New community event</strong>
                <small className="helper-text">
                  Click the map to choose a location.
                </small>
                <small className="helper-text">
                  {pickedCoords.lat.toFixed(4)}, {pickedCoords.lng.toFixed(4)}
                </small>
              </div>
              <input
                type="text"
                required
                aria-label="Event name"
                placeholder="Event name"
                value={newEvent.name}
                onChange={(e) => setNewEvent({ ...newEvent, name: e.target.value })}
              />
              <input
                type="text"
                aria-label="Date and time"
                placeholder="Date and time (e.g. Sat, Dec 12 · 7:00 PM)"
                value={newEvent.scheduleText}
                onChange={(e) => setNewEvent({ ...newEvent, scheduleText: e.target.value })}
              />
              <input
                type="text"
                aria-label="Venue or address"
                placeholder="Venue or address"
                value={newEvent.address}
                onChange={(e) => setNewEvent({ ...newEvent, address: e.target.value })}
              />
              <button className="button button-primary" type="submit">Save event</button>
            </form>
          )}

          <nav className="view-tabs" aria-label="Result views">
            {[
              { id: "all", label: "Explore" },
              { id: "place", label: "Places" },
              { id: "seatgeek", label: "Events" },
              { id: "community", label: "Community" },
              { id: "saved", label: `Saved ${savedPlans.length}` },
              { id: "itinerary", label: `Itinerary ${itinerary.length}` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`view-tab ${kindFilter === tab.id ? "active" : ""}`}
                onClick={() => setKindFilter(tab.id)}
                aria-pressed={kindFilter === tab.id}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {kindFilter !== "saved" && kindFilter !== "itinerary" && (
            <section className="search-panel" aria-label="Search and filter results">
              <label className="field-label" htmlFor="item-search">What would you like to do?</label>
              <input
                id="item-search"
                type="search"
                placeholder="Name, activity, or address..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
              {(kindFilter === "all" || kindFilter === "seatgeek") && (
                <div className="field-group">
                  <label className="field-label" htmlFor="seatgeek-date-filter">When</label>
                  <select
                    id="seatgeek-date-filter"
                    value={seatGeekDateFilter}
                    onChange={(e) => setSeatGeekDateFilter(e.target.value)}
                  >
                    <option value="all">Any date</option>
                    <option value="day">Specific day</option>
                    <option value="weekend">Next weekend</option>
                    <option value="next7">Next 7 days</option>
                    <option value="next14">Next 14 days</option>
                    <option value="next30">Next 30 days</option>
                  </select>
                  {seatGeekDateFilter === "day" && (
                    <>
                      <input
                        type="date"
                        aria-label="Date to filter events"
                        value={seatGeekSelectedDate}
                        onChange={(e) => setSeatGeekSelectedDate(e.target.value)}
                      />
                      {!seatGeekSelectedDate && (
                        <small className="helper-text">Choose a day to see its events.</small>
                      )}
                    </>
                  )}
                </div>
              )}
              <button className="text-button" type="button" onClick={handleRegenerateList}>
                {discardedEventIds.size > 0
                  ? `Restore ${discardedEventIds.size} hidden`
                  : "Refresh results"}
              </button>
            </section>
          )}

          {kindFilter !== "saved" && kindFilter !== "itinerary" && (
            <details className="filter-panel">
              <summary>
                <span>Filters</span>
                <span className="filter-summary">Category, distance, and more</span>
              </summary>
              <div className="filter-content">
                <div className="field-group">
                  <label className="field-label" htmlFor="category-select">Category</label>
                  <select
                    id="category-select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {favoriteCategoryOptions.length > 0 && (
                      <optgroup label="★ Favorites">
                        {favoriteCategoryOptions.map((option) => (
                          <option key={option.id} value={option.id}>{option.label}</option>
                        ))}
                      </optgroup>
                    )}
                    {PLACE_CATEGORY_GROUPS.map((group) => {
                      const options = group.options.filter(
                        (option) => !favoriteCategoryIds.includes(option.id),
                      );
                      if (options.length === 0) return null;
                      return (
                        <optgroup key={group.label} label={group.label}>
                          {options.map((option) => (
                            <option key={option.id} value={option.id}>{option.label}</option>
                          ))}
                        </optgroup>
                      );
                    })}
                  </select>
                  <button
                    type="button"
                    className="text-button"
                    onClick={handleToggleFavoriteCategory}
                  >
                    {isCurrentCategoryFavorite
                      ? "★ Remove from favorites"
                      : "☆ Save category as a favorite"}
                  </button>
                  {favoriteCategoryOptions.length > 0 && (
                    <small className="helper-text">
                      Prioritized: {favoriteCategoryOptions.map((option) => option.label).join(" · ")}
                    </small>
                  )}
                </div>

                <label className="range-field">
                  <span>Search radius <strong>{(radius / 1000).toFixed(1)} km</strong></span>
                  <input
                    type="range"
                    min="1000"
                    max="20000"
                    step="1000"
                    value={radius}
                    onChange={(e) => handleRadiusChange(Number(e.target.value))}
                  />
                </label>
                <label className="range-field">
                  <span>Maximum distance <strong>{Number(maxDistanceKm).toFixed(1)} km</strong></span>
                  <input
                    type="range"
                    min="0.5"
                    max={radius / 1000}
                    step="0.5"
                    value={Math.min(maxDistanceKm, radius / 1000)}
                    onChange={(e) => setMaxDistanceKm(Number(e.target.value))}
                  />
                </label>
              </div>
            </details>
          )}

          <section className="results-section" aria-busy={loading}>
            <div className="results-heading">
              <div>
                <p className="eyebrow">
                  {kindFilter === "saved"
                    ? "YOUR COLLECTION"
                    : kindFilter === "itinerary"
                      ? "YOUR PLAN"
                      : "NEARBY"}
                </p>
                <h1>
                  {kindFilter === "saved"
                    ? "Saved plans"
                    : kindFilter === "itinerary"
                      ? "Itinerary"
                      : "Ideas for going out"}
                </h1>
              </div>
              <span className="result-count">{visibleItems.length}</span>
            </div>

            {loading && (
              <p className="message message-loading" role="status">
                <span className="loading-spinner" aria-hidden="true" />
                Finding places and events...
              </p>
            )}
            {locationError && <p className="message message-error" role="alert">{locationError}</p>}
            {placesError && <p className="message message-error" role="alert">{placesError}</p>}
            {seatGeekError && <p className="message message-error" role="alert">{seatGeekError}</p>}
            {planError && <p className="message message-error" role="alert">{planError}</p>}

            {kindFilter === "itinerary" ? (
              <section className="itinerary-panel">
                <div className="itinerary-summary">
                  <strong>{itineraryDistanceKm.toFixed(1)} km</strong>
                  <span>Estimated total distance</span>
                </div>
                <p className="helper-text">
                  Straight-line distance from the starting point to each stop; this is not a street route.
                </p>
                {itineraryLegs.length === 0 ? (
                  <p className="empty-state">Add places or events from the results to build your itinerary.</p>
                ) : (
                  <>
                    <ol className="itinerary-list">
                      {itineraryLegs.map(({ item, distanceKm }, index) => (
                        <li key={item.id} className="itinerary-stop">
                          <div className="stop-number">{index + 1}</div>
                          <div className="stop-details">
                            <strong>{item.name}</strong>
                            <span>{item.scheduleLabel || item.openingHours || "Hours not listed"}</span>
                            <span>{item.address}</span>
                            <small>
                              {distanceKm.toFixed(1)} km from{" "}
                              {index === 0 ? "the starting point" : `stop ${index}`}
                            </small>
                            <div className="stop-actions">
                              <button
                                type="button"
                                className="button button-small"
                                disabled={index === 0}
                                onClick={() => handleMoveItineraryStop(index, -1)}
                                aria-label={`Move ${item.name} up`}
                              >
                                ↑
                              </button>
                              <button
                                type="button"
                                className="button button-small"
                                disabled={index === itinerary.length - 1}
                                onClick={() => handleMoveItineraryStop(index, 1)}
                                aria-label={`Move ${item.name} down`}
                              >
                                ↓
                              </button>
                              <button
                                type="button"
                                className="text-button danger-button"
                                onClick={() => handleToggleItinerary(item)}
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ol>
                    <div className="itinerary-actions">
                      <button className="button button-primary" type="button" onClick={handleShareItinerary}>
                        Share via WhatsApp
                      </button>
                      <button className="button button-secondary" type="button" onClick={handleClearItinerary}>
                        Clear itinerary
                      </button>
                    </div>
                  </>
                )}
              </section>
            ) : loading && visibleItems.length === 0 && kindFilter !== "saved" ? (
              <ResultSkeletons />
            ) : visibleItems.length === 0 ? (
              <div className="empty-state">
                {kindFilter === "saved"
                  ? "You haven't saved any places or events yet."
                  : "No results found. Try different filters or expand the search radius."}
              </div>
            ) : (
              <>
                <ul className="result-list">
                  {visibleItems.map((item) => {
                    const style = KIND_STYLE[item.kind] || KIND_STYLE.place;
                    const detailText =
                      item.scheduleLabel ||
                      (item.openingHours ? `🕒 ${item.openingHours}` : "");
                    const isSaved = savedPlans.some((saved) => saved.id === item.id);
                    const isInItinerary = itinerary.some((stop) => stop.id === item.id);

                    return (
                      <li
                        key={item.id}
                        className={`result-card ${selectedItem?.id === item.id ? "selected" : ""}`}
                        onClick={() => setSelectedItem(item)}
                      >
                        <div className="result-card-top">
                          <span
                            className={`kind-badge kind-${item.kind || "place"}`}
                            style={{ backgroundColor: style.bg, color: style.color }}
                          >
                            {style.badge}
                          </span>
                          <span className="distance-badge">{item.distanceKm.toFixed(1)} km</span>
                        </div>
                        <strong className="result-title">{item.name}</strong>
                        <span className="result-address">{item.address}</span>
                        {detailText && <span className="result-detail">{detailText}</span>}
                        {item.url && (
                          <a
                            className="result-link"
                            href={item.url}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                          >
                            View details <span aria-hidden="true">↗</span>
                          </a>
                        )}
                        <div className="result-actions">
                          <button
                            type="button"
                            className={`button button-small ${isSaved ? "button-active" : ""}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleSavedPlan(item);
                            }}
                          >
                            {isSaved ? "✓ Saved" : "♡ Save"}
                          </button>
                          <button
                            type="button"
                            className={`button button-small ${isInItinerary ? "button-active" : ""}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleItinerary(item);
                            }}
                          >
                            {isInItinerary ? "✓ In itinerary" : "+ Add to itinerary"}
                          </button>
                          {(item.kind === "community" || item.kind === "seatgeek") && (
                            <button
                              type="button"
                              className="text-button danger-button"
                              onClick={(e) => handleDiscardEvent(e, item)}
                            >
                              Hide
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
                {loading && <ResultSkeletons count={2} />}
              </>
            )}
          </section>
        </div>
      </aside>

      <main className="map-panel" aria-label="Map of places and events">
        <section className="map-frame">
          <header className="map-toolbar">
            <div className="map-heading">
              <span className="map-heading-icon" aria-hidden="true">⌖</span>
              <span>
                <strong>Explore the map</strong>
                <small>{cityLabel || "Browse nearby places and events"}</small>
              </span>
            </div>
            <div className="map-result-count">
              <strong>{visibleItems.length}</strong>
              <span>{visibleItems.length === 1 ? "result" : "results"}</span>
            </div>
          </header>
          <div className="map-viewport">
            <LeafletMap
              center={center}
              radius={radius}
              items={visibleItems}
              selectedItem={selectedItem}
              onSelectItem={setSelectedItem}
              pickMode={showCreateForm}
              pickedCoords={pickedCoords}
              onPickCoords={setPickedCoords}
            />
            <div className="map-status" role="status">
              <span className={`status-dot ${loading ? "is-loading" : ""}`} />
              {loading
                ? "Updating map..."
                : `${visibleItems.length} ${visibleItems.length === 1 ? "result" : "results"} shown`}
            </div>
            {showCreateForm && (
              <div className="map-hint">Click the map to pin your event</div>
            )}
            <div className="map-legend" aria-label="Map marker legend">
              <span><i className="legend-dot legend-place" /> Places</span>
              <span><i className="legend-dot legend-event" /> Events</span>
              <span><i className="legend-dot legend-community" /> Community</span>
            </div>
          </div>
        </section>
      </main>
    </div>
    {pendingDiscard && (
      <div
        className="dialog-backdrop"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) setPendingDiscard(null);
        }}
      >
        <section
          className="confirm-dialog"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="discard-title"
          aria-describedby="discard-description"
          ref={discardDialogRef}
          tabIndex={-1}
        >
          <div className="dialog-icon" aria-hidden="true">!</div>
          <h2 id="discard-title">Hide this event?</h2>
          <p id="discard-description">
            <strong>{pendingDiscard.name}</strong> will be hidden from your results until you refresh the list.
          </p>
          <div className="dialog-actions">
            <button
              type="button"
              className="button button-secondary"
              onClick={() => setPendingDiscard(null)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="button button-danger"
              onClick={handleConfirmDiscard}
            >
              Hide event
            </button>
          </div>
        </section>
      </div>
    )}
    </>
  );
}
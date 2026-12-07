let loaderPromise = null;

export function loadGoogleMaps() {
  if (loaderPromise) return loaderPromise;

  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    return Promise.reject(
      new Error("VITE_GOOGLE_MAPS_API_KEY is missing. Check your .env file.")
    );
  }

  loaderPromise = new Promise((resolve, reject) => {
    if (window.google?.maps?.importLibrary) {
      resolve(window.google.maps);
      return;
    }

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&v=weekly`;
    script.async = true;
    script.defer = true;

    script.onload = () => resolve(window.google.maps);
    script.onerror = () =>
      reject(new Error("Could not connect to Google Maps Platform."));

    document.head.appendChild(script);
  });

  return loaderPromise;
}

// Optimized fields to balance visual richness and API cost
const PLACE_FIELDS = [
  "id",
  "displayName",
  "location",
  "formattedAddress",
  "rating",
  "userRatingCount",
  "priceLevel",
  "regularOpeningHours",
  "photos",
  "googleMapsURI",
];

export async function findPlaces({ center, radius, category, textQuery }) {
  const maps = await loadGoogleMaps();
  const { Place } = await maps.importLibrary("places");

  // If the user typed a free search (e.g., "escape room" or "karaoke"), we used searchByText
  if (textQuery && textQuery.trim().length > 0) {
    const { places } = await Place.searchByText({
      textQuery: textQuery.trim(),
      fields: PLACE_FIELDS,
      locationBias: {
        center,
        radius: Number(radius),
      },
      maxResultCount: 16,
    });
    return places || [];
  }

  // Otherwise, we used searchNearby with the selected category
  const { places } = await Place.searchNearby({
    fields: PLACE_FIELDS,
    locationRestriction: {
      center,
      radius: Number(radius),
    },
    includedPrimaryTypes: [category],
    maxResultCount: 16,
  });

  return places || [];
}
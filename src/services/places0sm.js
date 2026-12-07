import L from "leaflet";
import { PLACE_CATEGORIES } from "../data/placeCategories";

const OVERPASS_ENDPOINTS = [
  "https://maps.vk.com/osm/tools/overpass/api/interpreter",
  "https://ovp.dresel.systems/api-na/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];

function getCategoryConfig(category) {
  return (
    PLACE_CATEGORIES.find((option) => option.id === category) ||
    PLACE_CATEGORIES[0]
  );
}

function getMatchingCategory(tags, categories) {
  return (
    categories.find(
      (category) =>
        tags[category.tagKey] === category.tagValue,
    ) || categories[0]
  );
}

export function calculateDistanceKm(origin, target) {
  const from = L.latLng(origin.lat, origin.lng);
  const to = L.latLng(target.lat, target.lng);
  return from.distanceTo(to) / 1000;
}

export async function geocodeCity(cityName) {
  const query = cityName.trim();
  if (!query) {
    throw new Error("Enter a city name.");
  }

  const params = new URLSearchParams({
    q: query,
    format: "jsonv2",
    addressdetails: "1",
    limit: "5",
    "accept-language": "en",
  });
  const response = await fetchWithTimeout(
    `https://nominatim.openstreetmap.org/search?${params.toString()}`,
    {
      headers: { Accept: "application/json" },
    },
    8000,
  );
  const results = await parseJsonSafely(response);

  if (!Array.isArray(results) || results.length === 0) {
    throw new Error(
      `"${query}" was not found. Try adding the state or country.`,
    );
  }

  const settlementTypes = new Set([
    "city",
    "town",
    "village",
    "municipality",
    "hamlet",
  ]);
  const result =
    results.find((candidate) => settlementTypes.has(candidate.addresstype)) ||
    results[0];
  const lat = Number(result.lat);
  const lng = Number(result.lon);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw new Error(`Could not find coordinates for "${query}".`);
  }

  return {
    center: { lat, lng },
    displayName: result.display_name || result.name || query,
  };
}

async function fetchWithTimeout(url, options, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

async function parseJsonSafely(response) {
  const text = await response.text();
  const trimmed = text.trim();

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${trimmed.slice(0, 80)}`);
  }

  if (!trimmed.startsWith("{") && !trimmed.startsWith("[")) {
    throw new Error(`Non-JSON response from server (${trimmed.slice(0, 40)}...)`);
  }

  return JSON.parse(trimmed);
}

async function fallbackSearchNominatim({ center, radius, category }) {
  const { searchTerm: keyword } = getCategoryConfig(category);
  const latDelta = Number(radius) / 111320;
  const lngDelta =
    Number(radius) / (111320 * Math.cos((center.lat * Math.PI) / 180) || 1);

  const viewbox = [
    center.lng - lngDelta,
    center.lat + latDelta,
    center.lng + lngDelta,
    center.lat - latDelta,
  ].join(",");

  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
    keyword
  )}&viewbox=${encodeURIComponent(viewbox)}&bounded=1&limit=25&extratags=1`;

  const response = await fetchWithTimeout(
    url,
    {
      headers: {
        Accept: "application/json",
      },
    },
    8000
  );

  const items = await parseJsonSafely(response);

  return items
    .map((item) => {
      const lat = Number(item.lat);
      const lng = Number(item.lon);
      if (Number.isNaN(lat) || Number.isNaN(lng)) return null;

      const distanceKm = calculateDistanceKm(center, { lat, lng });
      if (distanceKm > Number(radius) / 1000) return null;

      const shortName = item.display_name?.split(",")[0] || "Unnamed place";
      const openingHours =
        item.extratags?.opening_hours ||
        "Hours not listed on OpenStreetMap";
      const website = item.extratags?.website || null;

      return {
        id: `nominatim/${item.place_id}`,
        kind: "place",
        categoryId: category,
        name: shortName,
        lat,
        lng,
        address: item.display_name || "Address unavailable",
        openingHours,
        scheduleLabel: `🕒 ${openingHours}`,
        website,
        url: website,
        distanceKm,
      };
    })
    .filter(Boolean);
}

export async function searchNearbyPlaces({
  center,
  radius,
  category,
  categories = [],
}) {
  const categoryIds = [...new Set([...categories, category || "cafe"])];
  const categoryConfigs = categoryIds.map((id) => {
    const config = getCategoryConfig(id);
    const match = config.overpassFilter.match(/^\["([^"]+)"="([^"]+)"\]$/);
    if (!match) {
      throw new Error(`Invalid OpenStreetMap filter for ${config.id}.`);
    }
    return { ...config, tagKey: match[1], tagValue: match[2] };
  });
  const around = `(around:${Number(radius)},${center.lat},${center.lng})`;
  const filtersByKey = new Map();
  categoryConfigs.forEach(({ tagKey, tagValue }) => {
    const values = filtersByKey.get(tagKey) || [];
    if (!values.includes(tagValue)) values.push(tagValue);
    filtersByKey.set(tagKey, values);
  });
  const selectors = [...filtersByKey]
    .flatMap(([key, values]) =>
      ["node", "way", "relation"].map(
        (type) =>
          `${type}["${key}"~"^(${values.join("|")})$"]${around};`,
      ),
    )
    .join("\n");

  const query = `
    [out:json][timeout:15];
    (
      ${selectors}
    );
    out center tags;
  `;

  let lastError = null;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const response = await fetchWithTimeout(
        endpoint,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
          },
          body: `data=${encodeURIComponent(query)}`,
        },
        20000
      );

      const data = await parseJsonSafely(response);
      const elements = data.elements || [];
      const seenIds = new Set();

      return elements
        .map((el) => {
          const lat = el.lat ?? el.center?.lat;
          const lng = el.lon ?? el.center?.lon;
          if (typeof lat !== "number" || typeof lng !== "number") return null;

          const tags = el.tags || {};
          const id = `${el.type}/${el.id}`;
          if (seenIds.has(id)) return null;
          seenIds.add(id);

          const matchedCategory = getMatchingCategory(tags, categoryConfigs);
          const street = tags["addr:street"] || "";
          const houseNumber = tags["addr:housenumber"] || "";
          const address =
            [street, houseNumber].filter(Boolean).join(" ") ||
            tags["addr:city"] ||
            "Address not listed on OSM";

          const distanceKm = calculateDistanceKm(center, { lat, lng });
          const openingHours =
            tags.opening_hours || "Hours not listed on OpenStreetMap";
          const website = tags.website || null;

          return {
            id,
            kind: "place",
            categoryId: matchedCategory.id,
            name: tags.name || "Unnamed place",
            lat,
            lng,
            address,
            openingHours,
            scheduleLabel: `🕒 ${openingHours}`,
            website,
            url: website,
            distanceKm,
          };
        })
        .filter(Boolean);
    } catch (err) {
      lastError = err;
    }
  }

  try {
    return await fallbackSearchNominatim({
      center,
      radius,
      category: categoryConfigs[0].id,
    });
  } catch (fallbackErr) {
    throw new Error(
      `Places could not be loaded right now (${lastError?.message || fallbackErr?.message}).`,
      { cause: fallbackErr }
    );
  }
}
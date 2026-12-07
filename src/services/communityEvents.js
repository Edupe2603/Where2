import { calculateDistanceKm } from "./places0sm";

const STORAGE_KEY = "where2_community_events_v1";

const SEED_EVENTS = [
  {
    id: "evt-seed-1",
    name: "Board Game Night & Coffee",
    lat: 33.9905,
    lng: -83.8985,
    address: "Dacula Community Center",
    scheduleText: "Sat, Dec 5 · 5:00 PM",
  },
  {
    id: "evt-seed-2",
    name: "Friendly 5-a-side Soccer Match",
    lat: 33.9845,
    lng: -83.8912,
    address: "Municipal Park Courts",
    scheduleText: "Sun, Dec 6 · 10:00 AM",
  },
];

function readStoredEvents() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_EVENTS));
    return SEED_EVENTS;
  }

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return SEED_EVENTS;

    return parsed.map((event) => {
      const seedEvent = SEED_EVENTS.find((seed) => seed.id === event?.id);
      if (!seedEvent) return event;
      if (
        event.name === seedEvent.name &&
        event.address === seedEvent.address &&
        event.scheduleText === seedEvent.scheduleText
      ) {
        return event;
      }

      return {
        ...event,
        name: seedEvent.name,
        address: seedEvent.address,
        scheduleText: seedEvent.scheduleText,
      };
    });
  } catch {
    return SEED_EVENTS;
  }
}

export function getCommunityEvents({ center, radiusMeters }) {
  const events = readStoredEvents();

  return events
    .map((evt) => {
      const distanceKm = calculateDistanceKm(center, { lat: evt.lat, lng: evt.lng });
      return {
        id: evt.id,
        kind: "community",
        name: evt.name,
        lat: evt.lat,
        lng: evt.lng,
        address: evt.address,
        scheduleLabel: `👥 ${evt.scheduleText || "Date to be confirmed"}`,
        url: null,
        distanceKm,
      };
    })
    .filter((evt) => evt.distanceKm <= Number(radiusMeters) / 1000);
}

export function createCommunityEvent({ name, scheduleText, address, lat, lng }) {
  const existing = readStoredEvents();

  const newEvent = {
    id: `evt-${Date.now()}`,
    name: name.trim(),
    lat: Number(lat),
    lng: Number(lng),
    address: address.trim() || `${Number(lat).toFixed(4)}, ${Number(lng).toFixed(4)}`,
    scheduleText: scheduleText.trim() || "Date to be confirmed",
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify([newEvent, ...existing]));
  return newEvent;
}

export function deleteCommunityEvent(eventId) {
  const existing = readStoredEvents();
  const updated = existing.filter((e) => e.id !== eventId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}
import { calculateDistanceKm } from "./places0sm";

function shiftDate(dateString, days) {
  const date = new Date(`${dateString}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export async function searchSeatGeekEvents({
  center,
  radiusMeters,
  keyword = "",
  dateRange = null,
}) {
  const clientId = import.meta.env.VITE_SEATGEEK_CLIENT_ID;
  if (!clientId) {
    throw new Error("VITE_SEATGEEK_CLIENT_ID is missing from your .env file.");
  }

  const rangeKm = Math.max(1, Math.round(Number(radiusMeters) / 1000));
  const params = new URLSearchParams({
    client_id: clientId,
    lat: String(center.lat),
    lon: String(center.lng),
    range: `${rangeKm}km`,
    per_page: dateRange ? "100" : "20",
  });

  if (keyword && keyword.trim()) {
    params.set("q", keyword.trim());
  }

  if (dateRange) {
    params.set(
      "datetime_utc.gte",
      `${shiftDate(dateRange.start, -1)}T00:00:00`,
    );
    params.set(
      "datetime_utc.lte",
      `${shiftDate(dateRange.end, 1)}T23:59:59`,
    );
  }

  const response = await fetch(
    `https://api.seatgeek.com/2/events?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error(`SeatGeek returned status ${response.status}.`);
  }

  const data = await response.json();
  const events = data.events || [];

  return events
    .map((evt) => {
      const lat = Number(evt.venue?.location?.lat);
      const lng = Number(evt.venue?.location?.lon);
      if (Number.isNaN(lat) || Number.isNaN(lng)) return null;

      const dateRaw = evt.datetime_local || "";
      const formattedDate = dateRaw
        ? dateRaw.replace("T", " · ").slice(0, 18)
        : "Date to be confirmed";

      const venueName = evt.venue?.name || "Venue to be confirmed";
      const city = evt.venue?.city ? `, ${evt.venue.city}` : "";

      return {
        id: `sg/${evt.id}`,
        kind: "seatgeek",
        name: evt.title || "Untitled event",
        eventDate: dateRaw.slice(0, 10) || null,
        lat,
        lng,
        address: `${venueName}${city}`,
        scheduleLabel: `🎟️ ${formattedDate}`,
        url: evt.url || null,
        distanceKm: calculateDistanceKm(center, { lat, lng }),
      };
    })
    .filter(Boolean)
    .filter(
      (event) =>
        !dateRange ||
        (event.eventDate >= dateRange.start && event.eventDate <= dateRange.end),
    );
}
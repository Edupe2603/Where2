import { useEffect, useRef } from "react";
import { loadGoogleMaps } from "../services/googleMaps";

export default function MapCanvas({ center, places, selectedPlace, onSelectPlace }) {
  const mapDivRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef([]);
  const infoWindowRef = useRef(null);

  // Initialize map
  useEffect(() => {
    let mounted = true;

    async function init() {
      const maps = await loadGoogleMaps();
      const { Map, InfoWindow } = await maps.importLibrary("maps");
      if (!mounted || !mapDivRef.current) return;

      mapRef.current = new Map(mapDivRef.current, {
        center,
        zoom: 13,
        mapId: "WHERE2_MAP_ID",
        disableDefaultUI: false,
        clickableIcons: false,
      });

      infoWindowRef.current = new InfoWindow();
    }

    init();
    return () => {
      mounted = false;
    };
  }, [center]);

  // Recenterize when the base location changes
  useEffect(() => {
    if (mapRef.current && center) {
      mapRef.current.panTo(center);
    }
  }, [center]);

  // Draw markers
  useEffect(() => {
    let active = true;

    async function renderMarkers() {
      if (!mapRef.current) return;
      const maps = await loadGoogleMaps();
      const { AdvancedMarkerElement } = await maps.importLibrary("marker");
      if (!active) return;

      markersRef.current.forEach((m) => (m.map = null));
      markersRef.current = [];

      places.forEach((place) => {
        if (!place.location) return;
        const marker = new AdvancedMarkerElement({
          map: mapRef.current,
          position: place.location,
          title: place.displayName,
        });

        marker.addListener("click", () => onSelectPlace(place));
        markersRef.current.push(marker);
      });
    }

    renderMarkers();
    return () => {
      active = false;
    };
  }, [places, onSelectPlace]);

  // Focus on selected location
  useEffect(() => {
    if (!selectedPlace?.location || !mapRef.current || !infoWindowRef.current) return;

    mapRef.current.panTo(selectedPlace.location);
    mapRef.current.setZoom(15);

    infoWindowRef.current.setContent(`
      <div style="font-family: system-ui, sans-serif; max-width: 220px;">
        <strong>${selectedPlace.displayName || ""}</strong>
        <p style="margin: 4px 0; font-size: 12px; color: #444;">
          ${selectedPlace.formattedAddress || ""}
        </p>
        <span style="font-size: 12px;">⭐ ${selectedPlace.rating ?? "N/A"}</span>
      </div>
    `);
    infoWindowRef.current.setPosition(selectedPlace.location);
    infoWindowRef.current.open(mapRef.current);
  }, [selectedPlace]);

  return <div ref={mapDivRef} className="map-canvas" />;
}
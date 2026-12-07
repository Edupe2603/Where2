import { useEffect, useRef } from "react";
import L from "leaflet";

function getItemCoordinates(item) {
  const lat = item.location?.lat ?? item.lat;
  const lng = item.location?.lng ?? item.location?.lon ?? item.lng;

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return [lat, lng];
}

function createPopupContent(item) {
  const content = L.DomUtil.create("div");
  const title = L.DomUtil.create("strong", "", content);
  title.textContent = item.name || item.displayName || "Place";

  const address = item.address || item.formattedAddress;
  if (address) {
    const addressLine = L.DomUtil.create("div", "", content);
    addressLine.textContent = address;
  }

  const schedule = item.scheduleLabel || item.openingHours;
  if (schedule) {
    const scheduleLine = L.DomUtil.create("div", "", content);
    scheduleLine.textContent = schedule;
  }

  return content;
}

export default function LeafletMap({
  center,
  radius = 5000,
  items = [],
  selectedItem,
  onSelectItem,
  pickMode = false,
  pickedCoords,
  onPickCoords,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);
  const radiusCircleRef = useRef(null);
  const initialCenterRef = useRef(center);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const initialCenter = initialCenterRef.current;
    const map = L.map(containerRef.current).setView(
      [initialCenter.lat, initialCenter.lng],
      13,
    );

    L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
      attribution:
        "&copy; OpenStreetMap contributors, SRTM | &copy; OpenTopoMap (CC-BY-SA)",
      maxZoom: 17,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      radiusCircleRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (mapRef.current && center) {
      mapRef.current.panTo([center.lat, center.lng]);
    }
  }, [center]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !center || !Number.isFinite(radius) || radius < 0) return;

    const circleOptions = {
      color: "#2563eb",
      fillColor: "#3b82f6",
      fillOpacity: 0.15,
      opacity: 0.65,
      weight: 1,
    };

    if (!radiusCircleRef.current) {
      radiusCircleRef.current = L.circle(
        [center.lat, center.lng],
        { ...circleOptions, radius },
      ).addTo(map);
    } else {
      radiusCircleRef.current.setLatLng([center.lat, center.lng]);
      radiusCircleRef.current.setRadius(radius);
    }
  }, [center, radius]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return undefined;

    const handleMapClick = (event) => {
      onPickCoords?.({ lat: event.latlng.lat, lng: event.latlng.lng });
    };

    map.getContainer().style.cursor = pickMode ? "crosshair" : "";
    if (pickMode) map.on("click", handleMapClick);

    return () => {
      map.off("click", handleMapClick);
      map.getContainer().style.cursor = "";
    };
  }, [pickMode, onPickCoords]);

  useEffect(() => {
    const map = mapRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer) return;

    markersLayer.clearLayers();

    items.forEach((item) => {
      const coordinates = getItemCoordinates(item);
      if (!coordinates) return;

      const isSelected = selectedItem?.id === item.id;
      const color =
        item.kind === "seatgeek"
          ? "#7c3aed"
          : item.kind === "community"
            ? "#ea580c"
            : "#2563eb";
      const marker = L.circleMarker(coordinates, {
        radius: isSelected ? 10 : 7,
        color,
        fillColor: color,
        weight: 2,
        fillOpacity: 0.85,
      });

      marker.bindPopup(createPopupContent(item));
      marker.on("click", () => onSelectItem?.(item));
      marker.addTo(markersLayer);
    });

    if (pickMode && pickedCoords) {
      const pickedMarker = L.circleMarker(
        [pickedCoords.lat, pickedCoords.lng],
        {
          radius: 9,
          color: "#ea580c",
          fillColor: "#fb923c",
          weight: 2,
          fillOpacity: 0.9,
        },
      );
      pickedMarker.bindPopup("New event location");
      pickedMarker.addTo(markersLayer);
    }
  }, [items, selectedItem, onSelectItem, pickMode, pickedCoords]);

  useEffect(() => {
    const coordinates = selectedItem && getItemCoordinates(selectedItem);
    if (coordinates && mapRef.current) {
      mapRef.current.setView(coordinates, 16);
    }
  }, [selectedItem]);

  return <div ref={containerRef} style={{ width: "100%", height: "100%" }} />;
}

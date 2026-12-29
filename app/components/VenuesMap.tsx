"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Layers, MapPin } from "lucide-react";

export type MapVenue = {
  id: number;
  name: string;
  address: string;
  area: string;
  surface: string;
  playDay: string;
  playTime: string;
  latitude: number | null;
  longitude: number | null;
};

type VenuesMapProps = {
  venues?: MapVenue[];
  selectedVenueId?: number | null;
  onSelectVenue?: (id: number) => void;
  userLocation?: { lat: number; lng: number } | null;
  pickerMode?: boolean;
  pickedCoords?: { lat: number; lng: number } | null;
  onPickLocation?: (lat: number, lng: number) => void;
  defaultStyle?: "dark" | "street";
  heightClass?: string;
};

const DEFAULT_CENTER: [number, number] = [23.7584, 90.3592]; // Mohammadpur, Dhaka

const TILE_LAYERS = {
  dark: {
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attribution: "&copy; OpenStreetMap contributors &copy; CARTO",
  },
  street: {
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "&copy; OpenStreetMap contributors",
  },
};

function createPinIcon(active: boolean) {
  const bg = active ? "#F5B82E" : "#0047AB";
  const ring = active ? "rgba(245, 184, 46, 0.45)" : "rgba(0, 71, 171, 0.4)";
  const text = active ? "#001B52" : "#F8FAFF";
  const border = active ? "#001B52" : "#F8FAFF";
  return L.divIcon({
    className: "custom-stadium-pin",
    html: `<div style="position:relative;display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:9999px;background:${bg};color:${text};border:2.5px solid ${border};box-shadow:0 0 0 6px ${ring}, 0 8px 20px rgba(0,18,62,0.5);font-weight:800;font-size:13px;">11</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 18],
    popupAnchor: [0, -18],
  });
}

function createUserDotIcon() {
  return L.divIcon({
    className: "custom-user-pin",
    html: `<div style="width:18px;height:18px;border-radius:9999px;background:#F5B82E;border:3px solid #002366;box-shadow:0 0 0 8px rgba(245,184,46,0.35), 0 4px 12px rgba(0,18,62,0.45);"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -10],
  });
}

function escapeHtml(str: string) {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export default function VenuesMap({
  venues = [],
  selectedVenueId = null,
  onSelectVenue,
  userLocation = null,
  pickerMode = false,
  pickedCoords = null,
  onPickLocation,
  defaultStyle = "dark",
  heightClass = "h-[420px]",
}: VenuesMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);
  const markersRef = useRef<Map<number, L.Marker>>(new Map());
  const userMarkerRef = useRef<L.Marker | null>(null);
  const pickerMarkerRef = useRef<L.Marker | null>(null);
  const onPickRef = useRef(onPickLocation);
  const onSelectRef = useRef(onSelectVenue);

  const [mapStyle, setMapStyle] = useState<"dark" | "street">(defaultStyle);

  useEffect(() => {
    onPickRef.current = onPickLocation;
  }, [onPickLocation]);

  useEffect(() => {
    onSelectRef.current = onSelectVenue;
  }, [onSelectVenue]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter: [number, number] = pickedCoords
      ? [pickedCoords.lat, pickedCoords.lng]
      : DEFAULT_CENTER;

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: 16,
      scrollWheelZoom: pickerMode,
      zoomControl: true,
    });

    const cfg = TILE_LAYERS[defaultStyle];
    const layer = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;
    tileRef.current = layer;

    if (pickerMode) {
      map.on("click", (e: L.LeafletMouseEvent) => {
        const lat = Number(e.latlng.lat.toFixed(6));
        const lng = Number(e.latlng.lng.toFixed(6));
        onPickRef.current?.(lat, lng);
      });
    }

    return () => {
      map.remove();
      mapRef.current = null;
      tileRef.current = null;
      pickerMarkerRef.current = null;
      userMarkerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pickerMode]);

  // Switch tile layer when user toggles Dark / Street
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileRef.current) {
      map.removeLayer(tileRef.current);
    }
    const cfg = TILE_LAYERS[mapStyle];
    tileRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: 19,
    }).addTo(map);
  }, [mapStyle]);

  // Render venue markers (showcase mode)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || pickerMode) return;

    markersRef.current.forEach((m) => map.removeLayer(m));
    markersRef.current.clear();

    const valid = venues.filter(
      (v): v is MapVenue & { latitude: number; longitude: number } =>
        v.latitude != null && v.longitude != null
    );

    valid.forEach((v) => {
      const isSelected = selectedVenueId === v.id;
      const marker = L.marker([v.latitude, v.longitude], {
        icon: createPinIcon(isSelected),
      }).addTo(map);

      const gmapsDirUrl = `https://www.google.com/maps/dir/?api=1&destination=${v.latitude},${v.longitude}`;
      const osmUrl = `https://www.openstreetmap.org/?mlat=${v.latitude}&mlon=${v.longitude}#map=17/${v.latitude}/${v.longitude}`;

      marker.bindPopup(`
        <div style="min-width:200px;">
          <div style="font-weight:800;font-size:15px;color:#0047AB;">${escapeHtml(v.name)}</div>
          <div style="font-size:12px;color:#3A568C;margin-top:3px;">${escapeHtml(v.address)}</div>
          <div style="font-size:11px;color:#001B52;margin-top:6px;font-weight:600;">${escapeHtml(v.playDay)} &middot; ${escapeHtml(v.playTime)}</div>
          <div style="display:flex;gap:12px;margin-top:9px;font-size:11px;font-weight:700;">
            <a href="${gmapsDirUrl}" target="_blank" rel="noopener noreferrer" style="color:#0047AB;text-decoration:underline;">Google Directions</a>
            <a href="${osmUrl}" target="_blank" rel="noopener noreferrer" style="color:#3A568C;text-decoration:underline;">OpenStreetMap</a>
          </div>
        </div>
      `);

      marker.on("click", () => {
        onSelectRef.current?.(v.id);
      });

      markersRef.current.set(v.id, marker);
    });

    if (valid.length > 1 && selectedVenueId == null) {
      const bounds = L.latLngBounds(
        valid.map((v) => [v.latitude, v.longitude] as [number, number])
      );
      if (userLocation) {
        bounds.extend([userLocation.lat, userLocation.lng]);
      }
      map.fitBounds(bounds, { padding: [55, 55], maxZoom: 17 });
    } else if (valid.length === 1 && selectedVenueId == null) {
      map.setView([valid[0].latitude, valid[0].longitude], 16);
    }
  }, [venues, selectedVenueId, pickerMode, userLocation]);

  // Render user GPS marker (showcase mode)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || pickerMode) return;

    if (userMarkerRef.current) {
      map.removeLayer(userMarkerRef.current);
      userMarkerRef.current = null;
    }

    if (userLocation) {
      userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], {
        icon: createUserDotIcon(),
      })
        .addTo(map)
        .bindPopup(
          `<div style="font-weight:700;font-size:12px;color:#0047AB;">Your Location</div>`
        );
    }
  }, [userLocation, pickerMode]);

  // Focus selected venue marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map || pickerMode || selectedVenueId == null) return;
    const marker = markersRef.current.get(selectedVenueId);
    if (!marker) return;
    const pos = marker.getLatLng();
    map.flyTo(pos, 17, { duration: 0.65 });
    marker.openPopup();
  }, [selectedVenueId, pickerMode]);

  // Draggable picker marker sync (admin mode)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !pickerMode) return;

    if (!pickedCoords) {
      if (pickerMarkerRef.current) {
        map.removeLayer(pickerMarkerRef.current);
        pickerMarkerRef.current = null;
      }
      return;
    }

    if (!pickerMarkerRef.current) {
      const marker = L.marker([pickedCoords.lat, pickedCoords.lng], {
        icon: createPinIcon(true),
        draggable: true,
      }).addTo(map);

      marker.on("dragend", () => {
        const pos = marker.getLatLng();
        onPickRef.current?.(
          Number(pos.lat.toFixed(6)),
          Number(pos.lng.toFixed(6))
        );
      });

      pickerMarkerRef.current = marker;
    } else {
      pickerMarkerRef.current.setLatLng([pickedCoords.lat, pickedCoords.lng]);
    }

    const currentCenter = map.getCenter();
    const dist = currentCenter.distanceTo([pickedCoords.lat, pickedCoords.lng]);
    if (dist > 40) {
      map.flyTo([pickedCoords.lat, pickedCoords.lng], Math.max(map.getZoom(), 16), {
        duration: 0.55,
      });
    }
  }, [pickedCoords, pickerMode]);

  return (
    <div
      data-lenis-prevent
      className="relative overflow-hidden rounded-2xl border-2 border-brand-snow/85 bg-brand-cobalt-deep shadow-[0_18px_50px_rgba(0,18,62,0.5)]"
    >
      <div ref={containerRef} className={`w-full ${heightClass}`} />

      {/* Style toggle pill */}
      <button
        type="button"
        onClick={() => setMapStyle((s) => (s === "dark" ? "street" : "dark"))}
        className="absolute right-3 top-3 z-[400] inline-flex items-center gap-1.5 rounded-lg border border-brand-snow/25 bg-brand-cobalt-deep/95 px-3 py-1.5 text-xs font-semibold text-brand-snow shadow-lg backdrop-blur-md transition hover:border-brand-lime hover:text-brand-lime"
      >
        <Layers className="h-3.5 w-3.5 text-brand-lime" />
        {mapStyle === "dark" ? "Street Map" : "Dark Stadium"}
      </button>

      {pickerMode && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-[400] inline-flex items-center gap-1.5 rounded-full border border-brand-lime/70 bg-brand-cobalt-deep/95 px-3 py-1 text-[11px] font-semibold text-brand-lime backdrop-blur-md">
          <MapPin className="h-3.5 w-3.5" />
          Click map or drag the solar gold pin to place the turf
        </div>
      )}
    </div>
  );
}

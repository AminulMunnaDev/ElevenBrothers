"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

type ZoneMiniMapProps = {
  lat: number;
  lng: number;
  zoom?: number;
  label: string;
  pinBg: string;
  pinText: string;
  pinBorder: string;
  pinRing: string;
  badgeBg?: string;
  badgeText?: string;
};

export default function ZoneMiniMap({
  lat,
  lng,
  zoom = 14,
  label,
  pinBg,
  pinText,
  pinBorder,
  pinRing,
  badgeBg = "rgba(17, 17, 22, 0.86)",
  badgeText = "#F8FAFF",
}: ZoneMiniMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom,
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      boxZoom: false,
      keyboard: false,
      touchZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
    }).addTo(map);

    const icon = L.divIcon({
      className: "zone-welcome-pin",
      html: `<div style="display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:9999px;background:${pinBg};color:${pinText};border:2.5px solid ${pinBorder};box-shadow:0 0 0 8px ${pinRing}, 0 6px 18px rgba(0,0,0,0.45);font-weight:800;font-size:12px;">11</div>`,
      iconSize: [36, 36],
      iconAnchor: [18, 18],
    });

    L.marker([lat, lng], { icon, interactive: false }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [lat, lng, zoom, pinBg, pinText, pinBorder, pinRing]);

  return (
    <div
      aria-label={`Map of ${label}, Dhaka`}
      className="relative h-44 w-full overflow-hidden rounded-xl border border-black/15 sm:h-48"
    >
      <div ref={containerRef} className="h-full w-full" />
      <div
        className="pointer-events-none absolute bottom-2 right-2 z-[400] rounded-md px-2.5 py-0.5 text-[10px] font-bold tracking-wide backdrop-blur-xs"
        style={{ backgroundColor: badgeBg, color: badgeText }}
      >
        {label}, Dhaka
      </div>
    </div>
  );
}

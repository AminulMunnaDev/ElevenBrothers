"use client";

import { useMemo, useState } from "react";
import {
  Calendar,
  Clock,
  Crosshair,
  ExternalLink,
  Layers,
  MapPin,
  Navigation,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import SpotlightCard from "../components/SpotlightCard";
import VenuesMapWrapper from "../components/VenuesMapWrapper";

export type PublicVenue = {
  id: number;
  name: string;
  address: string;
  area: string;
  zone: string;
  surface: string;
  capacity: string;
  playDay: string;
  playTime: string;
  notes: string;
  latitude: number | null;
  longitude: number | null;
};

function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function VenuesShowcase({ venues }: { venues: PublicVenue[] }) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState<string | null>(null);

  const distances = useMemo(() => {
    if (!userLocation) return new Map<number, number>();
    const map = new Map<number, number>();
    for (const v of venues) {
      if (v.latitude != null && v.longitude != null) {
        map.set(
          v.id,
          haversineKm(
            userLocation.lat,
            userLocation.lng,
            v.latitude,
            v.longitude
          )
        );
      }
    }
    return map;
  }, [userLocation, venues]);

  const nearestId = useMemo(() => {
    let bestId: number | null = null;
    let bestDist = Infinity;
    distances.forEach((dist, id) => {
      if (dist < bestDist) {
        bestDist = dist;
        bestId = id;
      }
    });
    return bestId;
  }, [distances]);

  function handleCheckDistance() {
    if (!navigator.geolocation) {
      setLocError("Geolocation is not supported by your browser.");
      return;
    }
    setLocError(null);
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      () => {
        setLocating(false);
        setLocError(
          "Location permission denied — tap any turf card to view it on the map."
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  return (
    <div className="mt-8 space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant={userLocation ? "snow" : "default"}
            size="sm"
            disabled={locating}
            onClick={handleCheckDistance}
          >
            <Crosshair className="h-4 w-4" />
            {locating
              ? "Finding your location..."
              : userLocation
              ? "Refresh Distance from Me"
              : "Show Distance from Me"}
          </Button>
          {selectedId !== null && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSelectedId(null)}
            >
              Show All Grounds
            </Button>
          )}
        </div>
        <p className="text-xs text-brand-snow/70">
          Click any turf card to zoom directly to its pin on the map
        </p>
      </div>

      {locError && (
        <p className="rounded-xl border border-brand-lime/50 bg-brand-cobalt-deep/85 px-4 py-2.5 text-xs text-brand-lime">
          {locError}
        </p>
      )}

      {/* Split Layout: Snow White Turf Cards (Left) + Sticky Interactive Map (Right) */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="order-1 lg:sticky lg:top-24 lg:order-2 lg:col-span-7">
          <VenuesMapWrapper
            venues={venues}
            selectedVenueId={selectedId}
            onSelectVenue={setSelectedId}
            userLocation={userLocation}
            defaultStyle="street"
            heightClass="h-[360px] sm:h-[440px] lg:h-[600px]"
          />
        </div>

        <div className="order-2 space-y-4 lg:order-1 lg:col-span-5">
          {venues.map((v) => {
            const isSelected = selectedId === v.id;
            const hasCoords = v.latitude != null && v.longitude != null;
            const distKm = distances.get(v.id);
            const isNearest = nearestId === v.id;

            const directionsUrl = hasCoords
              ? `https://www.google.com/maps/dir/?api=1&destination=${v.latitude},${v.longitude}`
              : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${v.name}, ${v.address}`
                )}`;

            return (
              <div
                key={v.id}
                onClick={() => hasCoords && setSelectedId(v.id)}
                className={hasCoords ? "cursor-pointer" : undefined}
              >
                <SpotlightCard
                  surface="snow"
                  glowColor={isSelected ? "lime" : "cobalt"}
                  className={`p-5 transition ${
                    isSelected
                      ? "border-brand-lime ring-2 ring-brand-lime"
                      : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-heading text-2xl font-bold text-brand-ink">
                        {v.name}
                      </h2>
                      <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-brand-cobalt">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        {v.address}
                      </p>
                    </div>
                    <Badge variant="cobalt" className="shrink-0">
                      {v.area}
                    </Badge>
                  </div>

                  {distKm !== undefined && (
                    <div className="mt-3 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-cobalt-deep px-2.5 py-0.5 text-xs font-semibold text-brand-snow">
                        <Navigation className="h-3 w-3 text-brand-lime" />
                        ~
                        {distKm < 1
                          ? `${Math.round(distKm * 1000)} m`
                          : `${distKm.toFixed(1)} km`}{" "}
                        away
                      </span>
                      {isNearest && (
                        <Badge variant="win" className="text-[10px]">
                          Nearest Turf
                        </Badge>
                      )}
                    </div>
                  )}

                  <dl className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl border border-brand-snow-border bg-brand-snow-soft/80 p-2.5">
                      <dt className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-brand-ink-muted">
                        <Layers className="h-3 w-3 text-brand-cobalt" />
                        Surface
                      </dt>
                      <dd className="mt-0.5 font-semibold text-brand-ink">
                        {v.surface}
                      </dd>
                    </div>
                    <div className="rounded-xl border border-brand-snow-border bg-brand-snow-soft/80 p-2.5">
                      <dt className="text-[10px] font-semibold uppercase tracking-wider text-brand-ink-muted">
                        Format
                      </dt>
                      <dd className="mt-0.5 font-semibold text-brand-ink">
                        {v.capacity}
                      </dd>
                    </div>
                    <div className="rounded-xl border border-brand-snow-border bg-brand-snow-soft/80 p-2.5">
                      <dt className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-brand-ink-muted">
                        <Calendar className="h-3 w-3 text-brand-cobalt" />
                        Play Day
                      </dt>
                      <dd className="mt-0.5 font-semibold text-brand-ink">
                        {v.playDay}
                      </dd>
                    </div>
                    <div className="rounded-xl border border-brand-snow-border bg-brand-snow-soft/80 p-2.5">
                      <dt className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-brand-ink-muted">
                        <Clock className="h-3 w-3 text-brand-cobalt" />
                        Time
                      </dt>
                      <dd className="mt-0.5 font-semibold text-brand-ink">
                        {v.playTime}
                      </dd>
                    </div>
                  </dl>

                  {v.notes && (
                    <p className="mt-3 text-xs leading-relaxed text-brand-ink-muted">
                      {v.notes}
                    </p>
                  )}

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-brand-snow-border pt-3">
                    {hasCoords ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(v.id);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-brand-cobalt transition hover:text-brand-cobalt-bright"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        {isSelected ? "Focused on Map" : "View on Map"}
                      </button>
                    ) : (
                      <span className="text-xs text-brand-ink-muted/60">
                        Map pin pending
                      </span>
                    )}

                    <a
                      href={directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 rounded-lg bg-brand-cobalt px-3 py-1 text-xs font-semibold text-brand-snow transition hover:bg-brand-cobalt-bright"
                    >
                      Get Directions
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </SpotlightCard>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

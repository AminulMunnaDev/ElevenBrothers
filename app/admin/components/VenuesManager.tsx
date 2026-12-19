"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Crosshair,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import VenuesMapWrapper from "@/app/components/VenuesMapWrapper";
import { deleteVenue, saveVenue } from "../actions";

export type AdminVenue = {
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

type VenueForm = {
  id?: number;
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

type GeocodeSuggestion = {
  id: number;
  label: string;
  lat: number;
  lng: number;
};

const emptyVenue: VenueForm = {
  name: "",
  address: "40 Feet Road, Mohammadpur",
  area: "Mohammadpur",
  zone: "Mohammadpur",
  surface: "Artificial Turf",
  capacity: "5-a-side / 7-a-side",
  playDay: "Thursday",
  playTime: "9:00 PM - 10:30 PM",
  notes: "",
  latitude: 23.7584,
  longitude: 90.3592,
};

export default function VenuesManager({
  venues,
  onNotify,
}: {
  venues: AdminVenue[];
  onNotify: (msg: string, tone?: "success" | "error") => void;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<VenueForm | null>(null);
  const [placeQuery, setPlaceQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [suggestions, setSuggestions] = useState<GeocodeSuggestion[]>([]);
  const [locating, setLocating] = useState(false);
  const [isPending, startTransition] = useTransition();

  async function handleSearchPlace() {
    const q = placeQuery.trim();
    if (q.length < 2) return;
    setSearching(true);
    try {
      const res = await fetch(`/api/admin/geocode?q=${encodeURIComponent(q)}`);
      const json = (await res.json()) as {
        ok: boolean;
        results?: GeocodeSuggestion[];
        error?: string;
      };
      if (!json.ok) {
        onNotify(json.error ?? "Location search failed.", "error");
        return;
      }
      setSuggestions(json.results ?? []);
      if ((json.results ?? []).length === 0) {
        onNotify("No places found — try a nearby area name or click the map directly.", "error");
      }
    } catch {
      onNotify("Could not search places.", "error");
    } finally {
      setSearching(false);
    }
  }

  function handleUseMyLocation() {
    if (!navigator.geolocation) {
      onNotify("Geolocation is not supported by your browser.", "error");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setEditing((prev) =>
          prev
            ? {
                ...prev,
                latitude: Number(pos.coords.latitude.toFixed(6)),
                longitude: Number(pos.coords.longitude.toFixed(6)),
              }
            : prev
        );
        onNotify("Pinned to your current location!");
      },
      () => {
        setLocating(false);
        onNotify("Location access denied. Click directly on the map to pin.", "error");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  function openForm(form: VenueForm) {
    setEditing(form);
    setPlaceQuery("");
    setSuggestions([]);
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    if (editing.latitude == null || editing.longitude == null) {
      onNotify("Please click on the map to select the turf location.", "error");
      return;
    }

    startTransition(async () => {
      const res = await saveVenue({
        id: editing.id,
        name: editing.name,
        address: editing.address,
        area: editing.area,
        zone: editing.zone,
        surface: editing.surface,
        capacity: editing.capacity,
        playDay: editing.playDay,
        playTime: editing.playTime,
        notes: editing.notes,
        latitude: editing.latitude,
        longitude: editing.longitude,
      });
      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }
      onNotify(editing.id ? "Field updated!" : "New field added!");
      setEditing(null);
      router.refresh();
    });
  }

  function handleDelete(v: AdminVenue) {
    if (!confirm(`Delete venue "${v.name}"?`)) return;
    startTransition(async () => {
      const res = await deleteVenue(v.id);
      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }
      onNotify(`${v.name} deleted.`);
      router.refresh();
    });
  }

  const pickedCoords =
    editing && editing.latitude != null && editing.longitude != null
      ? { lat: editing.latitude, lng: editing.longitude }
      : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-white/60">
          Add or edit turfs and pick their exact location visually on the map —
          no coordinates needed.
        </p>
        <Button onClick={() => openForm({ ...emptyVenue })}>
          <Plus className="h-4 w-4" />
          Add Field / Venue
        </Button>
      </div>

      {editing && (
        <div className="rounded-xl border border-slate-800/90 bg-[#111622] p-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <Badge variant="default">
                {editing.id ? "Editing Ground" : "New Ground"}
              </Badge>
              <h2 className="mt-2 font-heading text-2xl font-bold uppercase text-white">
                {editing.id ? editing.name : "Add New Field / Turf"}
              </h2>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setEditing(null)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <form onSubmit={handleSave} className="mt-6 space-y-6">
            {/* Step 1: Visual Map Location Picker (No raw lat/lng inputs!) */}
            <div className="rounded-xl border border-white/10 bg-brand-navy-dark/55 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-heading text-base font-bold uppercase text-brand-gold">
                    1. Select Turf Location on Map
                  </h3>
                  <p className="text-xs text-white/50">
                    Search an area, click your current location, or click/drag
                    the gold pin directly onto the turf.
                  </p>
                </div>
                {pickedCoords ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Location Pinned
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-gold/35 bg-brand-gold/15 px-3 py-1 text-xs font-semibold text-brand-gold-light">
                    <MapPin className="h-3.5 w-3.5" />
                    Click map to pin
                  </span>
                )}
              </div>

              {/* Search bar + GPS button */}
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                  <Input
                    value={placeQuery}
                    onChange={(e) => setPlaceQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleSearchPlace();
                      }
                    }}
                    placeholder="Search place or area (e.g. Mohammadpur 40 Feet, Dhaka)..."
                    className="pl-9"
                  />
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={searching}
                  onClick={handleSearchPlace}
                >
                  {searching ? "Searching..." : "Find on Map"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={locating}
                  onClick={handleUseMyLocation}
                >
                  <Crosshair className="h-4 w-4 text-brand-gold" />
                  {locating ? "Locating..." : "My Location"}
                </Button>
              </div>

              {/* Search results dropdown */}
              {suggestions.length > 0 && (
                <div className="mt-2 divide-y divide-white/10 overflow-hidden rounded-xl border border-white/15 bg-brand-navy-dark/95">
                  {suggestions.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setEditing((prev) =>
                          prev
                            ? {
                                ...prev,
                                latitude: Number(s.lat.toFixed(6)),
                                longitude: Number(s.lng.toFixed(6)),
                                address:
                                  prev.address.trim() === "" ||
                                  prev.address === "40 Feet Road, Mohammadpur"
                                    ? s.label.split(",").slice(0, 3).join(", ")
                                    : prev.address,
                              }
                            : prev
                        );
                        setSuggestions([]);
                        setPlaceQuery(s.label.split(",")[0]);
                      }}
                      className="flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left text-xs text-white/80 transition hover:bg-brand-blue/25 hover:text-white"
                    >
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-gold" />
                      <span className="line-clamp-2">{s.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Interactive Draggable Pin Map */}
              <div className="mt-3">
                <VenuesMapWrapper
                  pickerMode
                  defaultStyle="street"
                  pickedCoords={pickedCoords}
                  heightClass="h-[340px]"
                  onPickLocation={(lat, lng) =>
                    setEditing((prev) =>
                      prev ? { ...prev, latitude: lat, longitude: lng } : prev
                    )
                  }
                />
              </div>
            </div>

            {/* Step 2: Field Details */}
            <div>
              <h3 className="font-heading text-base font-bold uppercase text-brand-blue-light">
                2. Turf Details &amp; Schedule
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-white/60">
                    Field / Turf Name *
                  </label>
                  <Input
                    required
                    value={editing.name}
                    onChange={(e) =>
                      setEditing({ ...editing, name: e.target.value })
                    }
                    placeholder="e.g. Go 7 Turf - Block 5"
                    className="mt-1"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-white/60">
                    Address
                  </label>
                  <Input
                    value={editing.address}
                    onChange={(e) =>
                      setEditing({ ...editing, address: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-white/60">
                    Area Label
                  </label>
                  <Input
                    value={editing.area}
                    onChange={(e) =>
                      setEditing({ ...editing, area: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-white/60">
                    Zone
                  </label>
                  <Input
                    value={editing.zone}
                    onChange={(e) =>
                      setEditing({ ...editing, zone: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-white/60">
                    Surface
                  </label>
                  <Input
                    value={editing.surface}
                    onChange={(e) =>
                      setEditing({ ...editing, surface: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-white/60">
                    Format / Capacity
                  </label>
                  <Input
                    value={editing.capacity}
                    onChange={(e) =>
                      setEditing({ ...editing, capacity: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-white/60">
                    Play Day
                  </label>
                  <Input
                    value={editing.playDay}
                    onChange={(e) =>
                      setEditing({ ...editing, playDay: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-white/60">
                    Play Time
                  </label>
                  <Input
                    value={editing.playTime}
                    onChange={(e) =>
                      setEditing({ ...editing, playTime: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-white/60">
                    Notes
                  </label>
                  <Textarea
                    value={editing.notes}
                    onChange={(e) =>
                      setEditing({ ...editing, notes: e.target.value })
                    }
                    rows={2}
                    className="mt-1"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditing(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving..." : "Save Field"}
              </Button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {venues.map((v) => {
          const isPinned = v.latitude != null && v.longitude != null;
          return (
            <div
              key={v.id}
              className="rounded-xl border border-slate-800/90 bg-[#111622] p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-heading text-xl font-bold text-white">
                    {v.name}
                  </h3>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs text-brand-blue-light">
                    <MapPin className="h-3.5 w-3.5" />
                    {v.address}
                  </p>
                </div>
                <Badge variant="default">{v.area}</Badge>
              </div>

              <p className="mt-3 text-xs text-white/60">
                {v.surface} &middot; {v.capacity}
                <br />
                {v.playDay}, {v.playTime}
              </p>

              <div className="mt-3">
                {isPinned ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" />
                    Pinned on Map
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full border border-brand-gold/30 bg-brand-gold/10 px-2.5 py-0.5 text-[11px] font-semibold text-brand-gold-light">
                    Not pinned yet
                  </span>
                )}
              </div>

              {v.notes && (
                <p className="mt-2.5 text-xs text-white/45">{v.notes}</p>
              )}

              <div className="mt-4 flex justify-end gap-2 border-t border-white/10 pt-3">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => openForm({ ...v })}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit &amp; Pin
                </Button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => handleDelete(v)}
                  className="rounded-lg p-1.5 text-red-300 hover:bg-red-500/15"
                  aria-label={`Delete ${v.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle, Pencil, Plus, Trash2, X } from "lucide-react";
import type { RivalZone, TeamStats } from "@/db/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  deleteGalleryPhoto,
  deleteJoinRequest,
  saveGalleryPhoto,
  updateTeam,
} from "../actions";
import type { VenueOption } from "./FixturesManager";

export type AdminTeam = {
  id: string;
  name: string;
  zone: string;
  club: string;
  founded: number;
  homeVenueId: number | null;
  playSchedule: string;
  stats: TeamStats;
  rivalZones: RivalZone[];
};

export type AdminPhoto = {
  id: number;
  imageSeed: string;
  caption: string;
  matchDate: string;
  opponent: string | null;
  venue: string;
};

export type AdminJoinRequest = {
  id: number;
  name: string;
  phone: string;
  preferredPosition: string;
  message: string | null;
  createdAt: string;
};

// ---------------------------------------------------------------------------
// Team & Squad Stats Editor
// ---------------------------------------------------------------------------

export function TeamStatsManager({
  team,
  venues,
  onNotify,
}: {
  team: AdminTeam | null;
  venues: VenueOption[];
  onNotify: (msg: string, tone?: "success" | "error") => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [form, setForm] = useState(() =>
    team
      ? {
          ...team,
          homeVenueId: team.homeVenueId ? String(team.homeVenueId) : "",
          founded: String(team.founded),
          stats: { ...team.stats },
          rivalZones: team.rivalZones.map((r) => ({ ...r })),
        }
      : null
  );

  if (!form) {
    return (
      <div className="rounded-xl border border-slate-800/90 bg-[#111622] p-6 text-sm text-slate-400">
        No team record found in PostgreSQL. Run `npm run db:seed` first.
      </div>
    );
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;

    startTransition(async () => {
      const res = await updateTeam({
        id: form.id,
        name: form.name,
        zone: form.zone,
        club: form.club,
        founded: Number(form.founded) || 2024,
        homeVenueId: form.homeVenueId ? Number(form.homeVenueId) : null,
        playSchedule: form.playSchedule,
        stats: form.stats,
        rivalZones: form.rivalZones,
      });

      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }

      onNotify("Squad stats & head-to-head updated!");
      router.refresh();
    });
  }

  return (
    <div className="rounded-xl border border-slate-800/90 bg-[#111622] p-6">
      <h2 className="font-heading text-2xl font-bold uppercase text-white">
        Squad Overview &amp; Season Stats
      </h2>
      <p className="mt-1 text-sm text-white/55">
        Updates the public `/squad` overview, win-rate radar, and Home KPI card.
      </p>

      <form onSubmit={handleSave} className="mt-6 space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-white/60">
              Squad Name
            </label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-white/60">
              Zone
            </label>
            <Input
              value={form.zone}
              onChange={(e) => setForm({ ...form, zone: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-white/60">
              Founded Year
            </label>
            <Input
              type="number"
              value={form.founded}
              onChange={(e) => setForm({ ...form, founded: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-white/60">
              Primary Home Venue
            </label>
            <select
              value={form.homeVenueId}
              onChange={(e) =>
                setForm({ ...form, homeVenueId: e.target.value })
              }
              className="mt-1 flex h-10 w-full rounded-lg border border-white/15 bg-brand-navy-dark/80 px-3 text-sm text-white focus:border-brand-gold/80 focus:outline-none"
            >
              <option value="">None</option>
              {venues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-white/60">
              Play Schedule
            </label>
            <Input
              value={form.playSchedule}
              onChange={(e) =>
                setForm({ ...form, playSchedule: e.target.value })
              }
              className="mt-1"
            />
          </div>
        </div>

        {/* Team totals */}
        <div className="rounded-xl border border-white/10 bg-brand-navy-dark/55 p-4">
          <h3 className="font-heading text-base font-bold uppercase text-brand-gold">
            Season Record Totals
          </h3>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {(
              [
                { key: "matchesPlayed", label: "Matches" },
                { key: "wins", label: "Wins" },
                { key: "draws", label: "Draws" },
                { key: "losses", label: "Losses" },
                { key: "goalsFor", label: "Goals For" },
                { key: "goalsAgainst", label: "Goals Against" },
              ] as const
            ).map(({ key, label }) => (
              <div key={key}>
                <label className="text-[11px] uppercase tracking-wider text-white/50">
                  {label}
                </label>
                <Input
                  type="number"
                  min={0}
                  value={form.stats[key]}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      stats: {
                        ...form.stats,
                        [key]: Number(e.target.value) || 0,
                      },
                    })
                  }
                  className="mt-1"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Rival zones */}
        <div className="rounded-xl border border-white/10 bg-brand-navy-dark/55 p-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-base font-bold uppercase text-brand-blue-light">
              Head-to-Head by Rival Zone
            </h3>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() =>
                setForm({
                  ...form,
                  rivalZones: [
                    ...form.rivalZones,
                    { zone: "", matchesPlayed: 0, record: "0W 0D 0L" },
                  ],
                })
              }
            >
              <Plus className="h-3.5 w-3.5" />
              Add Zone
            </Button>
          </div>
          <div className="mt-3 space-y-2.5">
            {form.rivalZones.map((rz, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-2 rounded-lg border border-white/10 bg-brand-navy/40 p-3 sm:grid-cols-4"
              >
                <Input
                  value={rz.zone}
                  onChange={(e) => {
                    const next = [...form.rivalZones];
                    next[idx] = { ...rz, zone: e.target.value };
                    setForm({ ...form, rivalZones: next });
                  }}
                  placeholder="Zone name (e.g. Mirpur)"
                />
                <Input
                  type="number"
                  min={0}
                  value={rz.matchesPlayed}
                  onChange={(e) => {
                    const next = [...form.rivalZones];
                    next[idx] = {
                      ...rz,
                      matchesPlayed: Number(e.target.value) || 0,
                    };
                    setForm({ ...form, rivalZones: next });
                  }}
                  placeholder="Matches"
                />
                <Input
                  value={rz.record}
                  onChange={(e) => {
                    const next = [...form.rivalZones];
                    next[idx] = { ...rz, record: e.target.value };
                    setForm({ ...form, rivalZones: next });
                  }}
                  placeholder="e.g. 3W 0D 1L"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        rivalZones: form.rivalZones.filter((_, i) => i !== idx),
                      })
                    }
                    className="rounded-lg p-2 text-red-300 hover:bg-red-500/15"
                    aria-label="Remove zone"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : "Save Squad Stats"}
          </Button>
        </div>
      </form>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Gallery Manager
// ---------------------------------------------------------------------------

type GalleryForm = {
  id?: number;
  imageSeed: string;
  caption: string;
  matchDate: string;
  opponent: string;
  venue: string;
};

export function GalleryManager({
  photos,
  venues,
  onNotify,
}: {
  photos: AdminPhoto[];
  venues: VenueOption[];
  onNotify: (msg: string, tone?: "success" | "error") => void;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<GalleryForm | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    startTransition(async () => {
      const res = await saveGalleryPhoto({
        id: editing.id,
        imageSeed: editing.imageSeed,
        caption: editing.caption,
        matchDate: editing.matchDate,
        opponent: editing.opponent || null,
        venue: editing.venue,
      });
      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }
      onNotify(editing.id ? "Photo updated!" : "Photo added to gallery!");
      setEditing(null);
      router.refresh();
    });
  }

  function handleDelete(photo: AdminPhoto) {
    if (!confirm(`Delete "${photo.caption}" from gallery?`)) return;
    startTransition(async () => {
      const res = await deleteGalleryPhoto(photo.id);
      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }
      onNotify("Photo removed.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-white/60">
          Add or edit matchday photos shown in the `/gallery` grid.
        </p>
        <Button
          onClick={() =>
            setEditing({
              imageSeed: `mp-gallery-${photos.length + 1}`,
              caption: "",
              matchDate: new Date().toISOString().slice(0, 10),
              opponent: "",
              venue: venues[0]?.name ?? "Go 7 Turf",
            })
          }
        >
          <Plus className="h-4 w-4" />
          Add Photo
        </Button>
      </div>

      {editing && (
        <div className="rounded-xl border border-slate-800/90 bg-[#111622] p-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h2 className="font-heading text-2xl font-bold uppercase text-white">
              {editing.id ? "Edit Gallery Photo" : "Add Gallery Photo"}
            </h2>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setEditing(null)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
          <form onSubmit={handleSave} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-white/60">
                Caption *
              </label>
              <Input
                required
                value={editing.caption}
                onChange={(e) =>
                  setEditing({ ...editing, caption: e.target.value })
                }
                placeholder="e.g. Winning goal celebration"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-white/60">
                Image Seed *
              </label>
              <Input
                required
                value={editing.imageSeed}
                onChange={(e) =>
                  setEditing({ ...editing, imageSeed: e.target.value })
                }
                placeholder="e.g. mp-gallery-13"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-white/60">
                Match Date *
              </label>
              <Input
                type="date"
                required
                value={editing.matchDate}
                onChange={(e) =>
                  setEditing({ ...editing, matchDate: e.target.value })
                }
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-white/60">
                Opponent (optional)
              </label>
              <Input
                value={editing.opponent}
                onChange={(e) =>
                  setEditing({ ...editing, opponent: e.target.value })
                }
                placeholder="Leave blank for training"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-white/60">
                Venue
              </label>
              <Input
                value={editing.venue}
                onChange={(e) =>
                  setEditing({ ...editing, venue: e.target.value })
                }
                className="mt-1"
              />
            </div>
            <div className="flex justify-end gap-3 sm:col-span-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditing(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving..." : "Save Photo"}
              </Button>
            </div>
          </form>
        </div>
      )}

      <div className="divide-y divide-slate-800/80 overflow-hidden rounded-xl border border-slate-800/90 bg-[#111622]">
        {photos.map((p) => (
          <div
            key={p.id}
            className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-semibold text-white">{p.caption}</p>
              <p className="mt-0.5 text-xs text-white/50">
                {p.matchDate}
                {p.opponent && <> &middot; vs {p.opponent}</>} &middot; {p.venue}{" "}
                &middot; <span className="font-mono text-white/35">{p.imageSeed}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() =>
                  setEditing({
                    id: p.id,
                    imageSeed: p.imageSeed,
                    caption: p.caption,
                    matchDate: p.matchDate,
                    opponent: p.opponent ?? "",
                    venue: p.venue,
                  })
                }
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleDelete(p)}
                className="rounded-lg p-2 text-red-300 hover:bg-red-500/15"
                aria-label="Delete photo"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Join Requests Inbox
// ---------------------------------------------------------------------------

export function JoinRequestsManager({
  requests,
  onNotify,
}: {
  requests: AdminJoinRequest[];
  onNotify: (msg: string, tone?: "success" | "error") => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete(r: AdminJoinRequest) {
    if (!confirm(`Remove join inquiry from ${r.name}?`)) return;
    startTransition(async () => {
      const res = await deleteJoinRequest(r.id);
      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }
      onNotify("Inquiry removed.");
      router.refresh();
    });
  }

  if (requests.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800/90 bg-[#111622] p-10 text-center">
        <p className="font-heading text-xl text-slate-100">
          No Join Requests Yet
        </p>
        <p className="mt-1 text-sm text-slate-400">
          When players submit the form on `/join`, their inquiries will appear
          here.
        </p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-slate-800/80 overflow-hidden rounded-xl border border-slate-800/90 bg-[#111622]">
      {requests.map((r) => {
        const cleanPhone = r.phone.replace(/[^\d]/g, "");
        return (
          <div
            key={r.id}
            className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-heading text-lg font-bold text-white">
                  {r.name}
                </span>
                <Badge variant="default">{r.preferredPosition}</Badge>
              </div>
              <p className="mt-1 text-xs text-white/60">
                Phone: <span className="text-white">{r.phone}</span> &middot;{" "}
                {new Date(r.createdAt).toLocaleString("en-GB")}
              </p>
              {r.message && (
                <p className="mt-2 rounded-lg border border-white/10 bg-brand-navy-dark/60 px-3 py-2 text-xs text-white/75">
                  {r.message}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              {cleanPhone && (
                <a
                  href={`https://wa.me/${cleanPhone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
              )}
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleDelete(r)}
                className="rounded-lg p-2 text-red-300 hover:bg-red-500/15"
                aria-label="Delete inquiry"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

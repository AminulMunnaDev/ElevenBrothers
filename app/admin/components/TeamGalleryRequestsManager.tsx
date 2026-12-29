"use client";

import { useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  CheckSquare,
  ImagePlus,
  Loader2,
  MessageCircle,
  Pencil,
  Plus,
  Square,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { RivalZone, TeamStats } from "@/db/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  deleteGalleryPhoto,
  deleteGalleryPhotos,
  deleteJoinRequest,
  saveGalleryPhoto,
  saveGalleryPhotosBulk,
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
  captainPlayerId: number | null;
  viceCaptainPlayerId: number | null;
  playSchedule: string;
  stats: TeamStats;
  rivalZones: RivalZone[];
};

export type PlayerOption = {
  id: number;
  fullName: string;
  jerseyNumber: number;
  positionShort: string;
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
  players = [],
  onNotify,
}: {
  team: AdminTeam | null;
  venues: VenueOption[];
  players?: PlayerOption[];
  onNotify: (msg: string, tone?: "success" | "error") => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [form, setForm] = useState(() =>
    team
      ? {
          ...team,
          homeVenueId: team.homeVenueId ? String(team.homeVenueId) : "",
          captainPlayerId: team.captainPlayerId
            ? String(team.captainPlayerId)
            : "",
          viceCaptainPlayerId: team.viceCaptainPlayerId
            ? String(team.viceCaptainPlayerId)
            : "",
          founded: String(team.founded),
          stats: { ...team.stats },
          rivalZones: team.rivalZones.map((r) => ({ ...r })),
        }
      : null
  );

  if (!form) {
    return (
      <div className="snow-panel rounded-xl p-6 text-sm text-brand-ink-muted">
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
        captainPlayerId: form.captainPlayerId
          ? Number(form.captainPlayerId)
          : null,
        viceCaptainPlayerId: form.viceCaptainPlayerId
          ? Number(form.viceCaptainPlayerId)
          : null,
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
    <div className="snow-panel rounded-xl p-6">
      <h2 className="font-heading text-2xl font-bold uppercase text-brand-ink">
        Squad Overview &amp; Season Stats
      </h2>
      <p className="mt-1 text-sm text-brand-ink-muted">
        Updates the public `/squad` overview, win-rate radar, and Home KPI card.
      </p>

      <form onSubmit={handleSave} className="mt-6 space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
              Squad Name
            </label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
              Zone
            </label>
            <Input
              value={form.zone}
              onChange={(e) => setForm({ ...form, zone: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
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
            <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
              Primary Home Venue
            </label>
            <select
              value={form.homeVenueId}
              onChange={(e) =>
                setForm({ ...form, homeVenueId: e.target.value })
              }
              className="mt-1 flex h-10 w-full rounded-lg border border-brand-snow-border bg-white px-3 text-sm text-brand-ink focus:border-brand-cobalt focus:outline-none focus:ring-2 focus:ring-brand-lime/60"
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
            <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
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

        {/* Squad Leadership: Captain & Vice Captain */}
        <div className="rounded-xl border-2 border-brand-lime bg-brand-cobalt-deep p-5 text-brand-snow">
          <h3 className="font-heading text-lg font-bold uppercase tracking-wide text-brand-lime">
            {form.zone} Zone Leadership (Captain &amp; Vice Captain)
          </h3>
          <p className="mt-0.5 text-xs text-brand-snow/75">
            Assigned leaders receive official C / VC badges on the Squad page,
            Players Roster, and their Player Profile.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-brand-snow/80">
                Zone Captain (C)
              </label>
              <select
                value={form.captainPlayerId}
                onChange={(e) =>
                  setForm({ ...form, captainPlayerId: e.target.value })
                }
                className="mt-1 flex h-10 w-full rounded-lg border border-brand-snow-border bg-white px-3 text-sm font-semibold text-brand-ink focus:border-brand-lime focus:outline-none"
              >
                <option value="">Unassigned</option>
                {players.map((p) => (
                  <option key={p.id} value={p.id}>
                    #{p.jerseyNumber} {p.fullName} ({p.positionShort})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-brand-snow/80">
                Vice Captain (VC)
              </label>
              <select
                value={form.viceCaptainPlayerId}
                onChange={(e) =>
                  setForm({ ...form, viceCaptainPlayerId: e.target.value })
                }
                className="mt-1 flex h-10 w-full rounded-lg border border-brand-snow-border bg-white px-3 text-sm font-semibold text-brand-ink focus:border-brand-lime focus:outline-none"
              >
                <option value="">Unassigned</option>
                {players.map((p) => (
                  <option key={p.id} value={p.id}>
                    #{p.jerseyNumber} {p.fullName} ({p.positionShort})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Team totals */}
        <div className="rounded-xl border border-brand-snow-border bg-brand-snow-soft p-4">
          <h3 className="font-heading text-base font-bold uppercase text-brand-cobalt">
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
                <label className="text-[11px] font-semibold uppercase tracking-wider text-brand-ink-muted">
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
        <div className="rounded-xl border border-brand-snow-border bg-brand-snow-soft p-4">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-base font-bold uppercase text-brand-cobalt">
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
                className="grid grid-cols-1 gap-2 rounded-lg border border-brand-snow-border bg-white p-3 sm:grid-cols-4"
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
                    className="rounded-lg p-2 text-rose-600 hover:bg-rose-500/12"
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

type QueuedUpload = {
  url: string;
  caption: string;
};

function resolveGalleryThumb(seedOrUrl: string) {
  const trimmed = seedOrUrl.trim();
  if (trimmed.startsWith("/") || /^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://picsum.photos/seed/${trimmed}/200/200`;
}

function filenameToCaption(filename: string) {
  const base = filename.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
  if (!base) return "Matchday moment";
  return base.charAt(0).toUpperCase() + base.slice(1);
}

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
  const singleFileRef = useRef<HTMLInputElement>(null);
  const multiFileRef = useRef<HTMLInputElement>(null);

  const [editing, setEditing] = useState<GalleryForm | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [uploadingSingle, setUploadingSingle] = useState(false);

  // Batch device upload state
  const [batchUploading, setBatchUploading] = useState<{
    done: number;
    total: number;
  } | null>(null);
  const [batchQueue, setBatchQueue] = useState<QueuedUpload[]>([]);
  const [batchDate, setBatchDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [batchOpponent, setBatchOpponent] = useState("");
  const [batchVenue, setBatchVenue] = useState(
    () => venues[0]?.name ?? "Go 7 Turf"
  );

  const [isPending, startTransition] = useTransition();

  const allPhotoIds = photos.map((p) => p.id);
  const validSelectedIds = selectedIds.filter((id) => allPhotoIds.includes(id));
  const allSelected =
    photos.length > 0 && validSelectedIds.length === photos.length;

  function toggleSelect(id: number) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function toggleSelectAll() {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(allPhotoIds);
    }
  }

  async function uploadImageFile(file: File): Promise<string> {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "gallery");
    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: fd,
    });
    const json = (await res.json()) as {
      ok: boolean;
      url?: string;
      error?: string;
    };
    if (!json.ok || !json.url) {
      throw new Error(json.error ?? "Upload failed.");
    }
    return json.url;
  }

  async function handleSingleDeviceUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploadingSingle(true);
    try {
      const url = await uploadImageFile(file);
      setEditing((prev) =>
        prev
          ? {
              ...prev,
              imageSeed: url,
              caption: prev.caption.trim() || filenameToCaption(file.name),
            }
          : prev
      );
      onNotify("Image uploaded from device! Click Save Photo to add.");
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : "Failed to upload image.",
        "error"
      );
    } finally {
      setUploadingSingle(false);
      if (singleFileRef.current) singleFileRef.current.value = "";
    }
  }

  async function handleBatchDeviceUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    setEditing(null);
    setBatchUploading({ done: 0, total: files.length });

    const uploaded: QueuedUpload[] = [];
    let failed = 0;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const url = await uploadImageFile(file);
        uploaded.push({
          url,
          caption: filenameToCaption(file.name),
        });
      } catch {
        failed++;
      }
      setBatchUploading({ done: i + 1, total: files.length });
    }

    setBatchUploading(null);
    if (multiFileRef.current) multiFileRef.current.value = "";

    if (uploaded.length > 0) {
      setBatchQueue((prev) => [...prev, ...uploaded]);
      onNotify(
        failed > 0
          ? `Uploaded ${uploaded.length} photo(s) (${failed} failed). Review captions & click Add to Gallery.`
          : `Uploaded ${uploaded.length} photo(s)! Review captions & click Add to Gallery.`
      );
    } else {
      onNotify("Could not upload selected images.", "error");
    }
  }

  function handleSaveBatch(e: React.FormEvent) {
    e.preventDefault();
    if (batchQueue.length === 0) return;

    startTransition(async () => {
      const res = await saveGalleryPhotosBulk(
        batchQueue.map((item) => ({
          imageSeed: item.url,
          caption: item.caption.trim() || "Matchday moment",
          matchDate: batchDate,
          opponent: batchOpponent || null,
          venue: batchVenue || "Go 7 Turf",
        }))
      );
      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }
      onNotify(`Added ${res.data?.count ?? batchQueue.length} photo(s) to gallery!`);
      setBatchQueue([]);
      setBatchOpponent("");
      router.refresh();
    });
  }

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
      setSelectedIds((prev) => prev.filter((id) => id !== photo.id));
      onNotify("Photo removed.");
      router.refresh();
    });
  }

  function handleBulkDelete() {
    if (validSelectedIds.length === 0) return;
    if (
      !confirm(
        `Delete ${validSelectedIds.length} selected photo${
          validSelectedIds.length > 1 ? "s" : ""
        } from the gallery?`
      )
    ) {
      return;
    }
    startTransition(async () => {
      const res = await deleteGalleryPhotos(validSelectedIds);
      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }
      setSelectedIds([]);
      onNotify(
        `Deleted ${res.data?.count ?? validSelectedIds.length} photo(s).`
      );
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {/* Hidden multi-file picker for instant device uploads */}
      <input
        ref={multiFileRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        onChange={handleBatchDeviceUpload}
        className="hidden"
      />

      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-brand-snow/80">
          Upload photos directly from your device (single or multiple) or manage
          existing `/gallery` images.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            disabled={Boolean(batchUploading)}
            onClick={() => multiFileRef.current?.click()}
          >
            {batchUploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Uploading {batchUploading.done}/{batchUploading.total}...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                Upload from Device
              </>
            )}
          </Button>
          <Button
            type="button"
            variant="snow"
            onClick={() => {
              setBatchQueue([]);
              setEditing({
                imageSeed: "",
                caption: "",
                matchDate: new Date().toISOString().slice(0, 10),
                opponent: "",
                venue: venues[0]?.name ?? "Go 7 Turf",
              });
            }}
          >
            <Plus className="h-4 w-4" />
            Add Single Photo
          </Button>
        </div>
      </div>

      {/* Batch Upload Staging Panel (Multiple Device Photos) */}
      {batchQueue.length > 0 && (
        <div className="snow-panel rounded-xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-snow-border pb-4">
            <div>
              <Badge variant="default">
                {batchQueue.length} Photo{batchQueue.length > 1 ? "s" : ""} Ready
              </Badge>
              <h2 className="mt-2 font-heading text-2xl font-bold uppercase text-brand-ink">
                Add Uploaded Photos to Gallery
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outlineLight"
                size="sm"
                disabled={Boolean(batchUploading)}
                onClick={() => multiFileRef.current?.click()}
              >
                <ImagePlus className="h-4 w-4 text-brand-cobalt" />
                Add More
              </Button>
              <Button
                type="button"
                variant="ghostLight"
                size="icon"
                onClick={() => setBatchQueue([])}
                aria-label="Discard uploaded batch"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>

          <form onSubmit={handleSaveBatch} className="mt-5 space-y-5">
            {/* Shared match metadata */}
            <div className="grid grid-cols-1 gap-4 rounded-xl border border-brand-snow-border bg-brand-snow-soft p-4 sm:grid-cols-3">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Match Date *
                </label>
                <Input
                  type="date"
                  required
                  value={batchDate}
                  onChange={(e) => setBatchDate(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Opponent (optional)
                </label>
                <Input
                  value={batchOpponent}
                  onChange={(e) => setBatchOpponent(e.target.value)}
                  placeholder="Leave blank for training"
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Venue
                </label>
                <Input
                  value={batchVenue}
                  onChange={(e) => setBatchVenue(e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>

            {/* Uploaded photo thumbnails + individual editable captions */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {batchQueue.map((item, idx) => (
                <div
                  key={`${item.url}-${idx}`}
                  className="overflow-hidden rounded-xl border border-brand-snow-border bg-white p-3 shadow-xs"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-brand-snow-soft">
                    <Image
                      src={item.url}
                      alt={item.caption}
                      fill
                      unoptimized
                      sizes="320px"
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setBatchQueue((prev) =>
                          prev.filter((_, i) => i !== idx)
                        )
                      }
                      aria-label="Remove photo from batch"
                      className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-brand-cobalt-deep/90 text-brand-snow transition hover:bg-rose-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-2.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-brand-ink-muted">
                      Caption *
                    </label>
                    <Input
                      required
                      value={item.caption}
                      onChange={(e) => {
                        const next = [...batchQueue];
                        next[idx] = { ...item, caption: e.target.value };
                        setBatchQueue(next);
                      }}
                      placeholder="Photo caption"
                      className="mt-1 h-9 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outlineLight"
                onClick={() => setBatchQueue([])}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending
                  ? "Saving..."
                  : `Add ${batchQueue.length} Photo${
                      batchQueue.length > 1 ? "s" : ""
                    } to Gallery`}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Single Add / Edit Photo Form (with Device Upload) */}
      {editing && (
        <div className="snow-panel rounded-xl p-6">
          <div className="flex items-center justify-between border-b border-brand-snow-border pb-4">
            <h2 className="font-heading text-2xl font-bold uppercase text-brand-ink">
              {editing.id ? "Edit Gallery Photo" : "Add Gallery Photo"}
            </h2>
            <Button
              type="button"
              variant="ghostLight"
              size="icon"
              onClick={() => setEditing(null)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <form
            onSubmit={handleSave}
            className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            {/* Device Upload + Preview */}
            <div className="flex flex-col gap-4 rounded-xl border border-brand-snow-border bg-brand-snow-soft p-4 sm:col-span-2 sm:flex-row sm:items-center">
              <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-xl border border-brand-snow-border bg-white">
                {editing.imageSeed ? (
                  <Image
                    src={resolveGalleryThumb(editing.imageSeed)}
                    alt={editing.caption || "Preview"}
                    fill
                    unoptimized={editing.imageSeed.startsWith("/uploads/")}
                    sizes="128px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-brand-ink-muted/50">
                    <ImagePlus className="h-6 w-6" />
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-2.5">
                <div>
                  <h3 className="font-heading text-sm font-bold uppercase text-brand-cobalt">
                    Photo Image *
                  </h3>
                  <p className="text-xs text-brand-ink-muted">
                    Upload JPG, PNG, WebP, AVIF, or GIF (max 8 MB) from your
                    device, or paste an image URL.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={singleFileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                    onChange={handleSingleDeviceUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={uploadingSingle}
                    onClick={() => singleFileRef.current?.click()}
                  >
                    <ImagePlus className="h-4 w-4 text-brand-lime" />
                    {uploadingSingle
                      ? "Uploading..."
                      : "Choose Image from Device"}
                  </Button>
                  {editing.imageSeed && (
                    <Button
                      type="button"
                      variant="outlineLight"
                      size="sm"
                      onClick={() => setEditing({ ...editing, imageSeed: "" })}
                    >
                      Clear
                    </Button>
                  )}
                </div>

                <Input
                  required
                  value={editing.imageSeed}
                  onChange={(e) =>
                    setEditing({ ...editing, imageSeed: e.target.value })
                  }
                  placeholder="/uploads/gallery/... or image URL"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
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
              <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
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
              <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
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

            <div className="sm:col-span-2">
              <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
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
                variant="outlineLight"
                onClick={() => setEditing(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending || uploadingSingle}>
                {isPending ? "Saving..." : "Save Photo"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Bulk Selection & Multi-Delete Bar */}
      {photos.length > 0 && (
        <div className="snow-panel overflow-hidden rounded-xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-snow-border bg-brand-cobalt-deep px-5 py-3 text-brand-snow">
            <button
              type="button"
              onClick={toggleSelectAll}
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-snow transition hover:text-brand-lime"
            >
              {allSelected ? (
                <CheckSquare className="h-4 w-4 text-brand-lime" />
              ) : (
                <Square className="h-4 w-4 text-brand-snow/70" />
              )}
              {allSelected ? "Deselect All" : `Select All (${photos.length})`}
            </button>

            <div className="flex items-center gap-2.5">
              {validSelectedIds.length > 0 && (
                <>
                  <span className="rounded-full bg-brand-lime px-2.5 py-0.5 text-xs font-bold text-brand-ink">
                    {validSelectedIds.length} selected
                  </span>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    disabled={isPending}
                    onClick={handleBulkDelete}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Selected ({validSelectedIds.length})
                  </Button>
                </>
              )}
            </div>
          </div>

          <div className="divide-y divide-brand-snow-border">
            {photos.map((p) => {
              const checked = validSelectedIds.includes(p.id);
              return (
                <div
                  key={p.id}
                  className={`flex flex-col gap-3 px-5 py-3.5 transition sm:flex-row sm:items-center sm:justify-between ${
                    checked
                      ? "bg-brand-lime/15"
                      : "bg-white hover:bg-brand-snow-soft"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => toggleSelect(p.id)}
                      aria-label={
                        checked ? `Deselect ${p.caption}` : `Select ${p.caption}`
                      }
                      className="shrink-0 text-brand-cobalt transition hover:scale-105"
                    >
                      {checked ? (
                        <CheckSquare className="h-5 w-5 text-brand-cobalt" />
                      ) : (
                        <Square className="h-5 w-5 text-brand-ink-muted/60" />
                      )}
                    </button>

                    <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-lg border border-brand-snow-border bg-brand-snow-soft">
                      <Image
                        src={resolveGalleryThumb(p.imageSeed)}
                        alt={p.caption}
                        fill
                        unoptimized={p.imageSeed.startsWith("/uploads/")}
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-semibold text-brand-ink">
                        {p.caption}
                      </p>
                      <p className="mt-0.5 text-xs text-brand-ink-muted">
                        {p.matchDate}
                        {p.opponent && <> &middot; vs {p.opponent}</>} &middot;{" "}
                        {p.venue}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setBatchQueue([]);
                        setEditing({
                          id: p.id,
                          imageSeed: p.imageSeed,
                          caption: p.caption,
                          matchDate: p.matchDate,
                          opponent: p.opponent ?? "",
                          venue: p.venue,
                        });
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleDelete(p)}
                      className="rounded-lg p-2 text-rose-600 hover:bg-rose-500/12"
                      aria-label="Delete photo"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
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
      <div className="snow-panel rounded-xl p-10 text-center">
        <p className="font-heading text-xl font-bold text-brand-ink">
          No Join Requests Yet
        </p>
        <p className="mt-1 text-sm text-brand-ink-muted">
          When players submit the form on `/join`, their inquiries will appear
          here.
        </p>
      </div>
    );
  }

  return (
    <div className="snow-panel divide-y divide-brand-snow-border overflow-hidden rounded-xl">
      {requests.map((r) => {
        const cleanPhone = r.phone.replace(/[^\d]/g, "");
        return (
          <div
            key={r.id}
            className="flex flex-col gap-3 px-5 py-4 transition hover:bg-brand-snow-soft sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-heading text-lg font-bold text-brand-ink">
                  {r.name}
                </span>
                <Badge variant="cobalt">{r.preferredPosition}</Badge>
              </div>
              <p className="mt-1 text-xs text-brand-ink-muted">
                Phone: <span className="font-semibold text-brand-ink">{r.phone}</span>{" "}
                &middot; {new Date(r.createdAt).toLocaleString("en-GB")}
              </p>
              {r.message && (
                <p className="mt-2 rounded-lg border border-brand-snow-border bg-brand-snow-soft px-3 py-2 text-xs text-brand-ink">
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
                  className="inline-flex items-center gap-1.5 rounded-lg bg-brand-lime px-3 py-1.5 text-xs font-bold text-brand-ink transition hover:bg-brand-lime-bright"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
              )}
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleDelete(r)}
                className="rounded-lg p-2 text-rose-600 hover:bg-rose-500/12"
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

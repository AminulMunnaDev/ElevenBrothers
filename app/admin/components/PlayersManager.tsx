"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ExternalLink,
  ImagePlus,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type {
  PlayerContact,
  PlayerLifetimeStats,
  PlayerSeasonStats,
  PlayerSocialMedia,
} from "@/db/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import PlayerAvatar from "@/app/components/PlayerAvatar";
import {
  deletePlayer,
  quickBumpPlayerStat,
  savePlayer,
} from "../actions";

export type AdminPlayer = {
  id: number;
  fullName: string;
  nickname: string | null;
  jerseyNumber: number;
  position: string;
  positionShort: string;
  positions: string[];
  positionsShort: string[];
  age: number;
  dateOfBirth: string | null;
  height: number | null;
  weight: number | null;
  preferredFoot: string;
  zone: string;
  team: string;
  status: string;
  joinedDate: string | null;
  previousTeam: string | null;
  photo: string | null;
  contact: PlayerContact;
  socialMedia: PlayerSocialMedia;
  fitnessRating: number | null;
  trainingAttendance: number | null;
  awards: string[];
  statsLifetime: PlayerLifetimeStats;
  statsBySeason: PlayerSeasonStats[];
};

const ALL_POSITIONS = ["GK", "CB", "LB", "RB", "DM", "CM", "AM", "LW", "RW", "CF"];

type PlayerFormState = {
  id?: number;
  fullName: string;
  nickname: string;
  jerseyNumber: string;
  positionsShort: string[];
  age: string;
  dateOfBirth: string;
  height: string;
  weight: string;
  preferredFoot: string;
  zone: string;
  team: string;
  status: string;
  joinedDate: string;
  previousTeam: string;
  photo: string;
  phone: string;
  guardianContact: string;
  facebook: string;
  instagram: string;
  youtube: string;
  fitnessRating: string;
  trainingAttendance: string;
  awardsText: string;
  matches: string;
  goals: string;
  assists: string;
  yellowCards: string;
  redCards: string;
  statsBySeason: PlayerSeasonStats[];
};

function createEmptyForm(nextJersey: number): PlayerFormState {
  return {
    fullName: "",
    nickname: "",
    jerseyNumber: String(nextJersey),
    positionsShort: ["CM"],
    age: "21",
    dateOfBirth: "",
    height: "",
    weight: "",
    preferredFoot: "Right",
    zone: "Mohammadpur",
    team: "Mohammadpur Main Squad",
    status: "Active",
    joinedDate: "",
    previousTeam: "",
    photo: "",
    phone: "",
    guardianContact: "",
    facebook: "",
    instagram: "",
    youtube: "",
    fitnessRating: "",
    trainingAttendance: "",
    awardsText: "",
    matches: "0",
    goals: "0",
    assists: "0",
    yellowCards: "0",
    redCards: "0",
    statsBySeason: [
      {
        season: "2026",
        competition: "Mohammadpur Zone League",
        matches: 0,
        goals: 0,
        assists: 0,
        yellowCards: 0,
        redCards: 0,
      },
    ],
  };
}

function playerToForm(p: AdminPlayer): PlayerFormState {
  return {
    id: p.id,
    fullName: p.fullName,
    nickname: p.nickname ?? "",
    jerseyNumber: String(p.jerseyNumber),
    positionsShort: p.positionsShort.length > 0 ? [...p.positionsShort] : ["CM"],
    age: String(p.age),
    dateOfBirth: p.dateOfBirth ?? "",
    height: p.height != null ? String(p.height) : "",
    weight: p.weight != null ? String(p.weight) : "",
    preferredFoot: p.preferredFoot,
    zone: p.zone,
    team: p.team,
    status: p.status,
    joinedDate: p.joinedDate ?? "",
    previousTeam: p.previousTeam ?? "",
    photo: p.photo ?? "",
    phone: p.contact?.phone ?? "",
    guardianContact: p.contact?.guardianContact ?? "",
    facebook: p.socialMedia?.facebook ?? "",
    instagram: p.socialMedia?.instagram ?? "",
    youtube: p.socialMedia?.youtube ?? "",
    fitnessRating: p.fitnessRating != null ? String(p.fitnessRating) : "",
    trainingAttendance:
      p.trainingAttendance != null ? String(p.trainingAttendance) : "",
    awardsText: (p.awards ?? []).join(", "),
    matches: String(p.statsLifetime.matches),
    goals: String(p.statsLifetime.goals),
    assists: String(p.statsLifetime.assists),
    yellowCards: String(p.statsLifetime.yellowCards),
    redCards: String(p.statsLifetime.redCards),
    statsBySeason: p.statsBySeason.map((s) => ({ ...s })),
  };
}

export default function PlayersManager({
  players,
  onNotify,
}: {
  players: AdminPlayer[];
  onNotify: (msg: string, tone?: "success" | "error") => void;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editFormRef = useRef<HTMLDivElement>(null);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<PlayerFormState | null>(null);
  const [uploading, setUploading] = useState(false);
  const [isPending, startTransition] = useTransition();

  const editingKey = editing ? (editing.id ?? "new") : null;

  useEffect(() => {
    if (editingKey === null) return;
    requestAnimationFrame(() => {
      editFormRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }, [editingKey]);

  const nextJersey = useMemo(() => {
    const max = players.reduce((m, p) => Math.max(m, p.jerseyNumber), 0);
    return max + 1;
  }, [players]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return players;
    return players.filter(
      (p) =>
        p.fullName.toLowerCase().includes(q) ||
        (p.nickname && p.nickname.toLowerCase().includes(q)) ||
        (p.contact?.phone && p.contact.phone.toLowerCase().includes(q)) ||
        String(p.jerseyNumber).includes(q) ||
        p.positionsShort.some((pos) => pos.toLowerCase().includes(q))
    );
  }, [players, search]);

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !editing) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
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
        onNotify(json.error ?? "Photo upload failed.", "error");
        return;
      }
      setEditing((prev) => (prev ? { ...prev, photo: json.url! } : prev));
      onNotify("Player photo uploaded! Click Save to keep changes.");
    } catch {
      onNotify("Photo upload failed.", "error");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  function togglePosition(pos: string) {
    if (!editing) return;
    const exists = editing.positionsShort.includes(pos);
    if (exists && editing.positionsShort.length === 1) return;
    setEditing({
      ...editing,
      positionsShort: exists
        ? editing.positionsShort.filter((x) => x !== pos)
        : [...editing.positionsShort, pos],
    });
  }

  function syncLifetimeFromSeasons() {
    if (!editing) return;
    const totals = editing.statsBySeason.reduce(
      (acc, s) => ({
        matches: acc.matches + (Number(s.matches) || 0),
        goals: acc.goals + (Number(s.goals) || 0),
        assists: acc.assists + (Number(s.assists) || 0),
        yellowCards: acc.yellowCards + (Number(s.yellowCards) || 0),
        redCards: acc.redCards + (Number(s.redCards) || 0),
      }),
      { matches: 0, goals: 0, assists: 0, yellowCards: 0, redCards: 0 }
    );
    setEditing({
      ...editing,
      matches: String(totals.matches),
      goals: String(totals.goals),
      assists: String(totals.assists),
      yellowCards: String(totals.yellowCards),
      redCards: String(totals.redCards),
    });
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;

    startTransition(async () => {
      const res = await savePlayer({
        id: editing.id,
        fullName: editing.fullName,
        nickname: editing.nickname || null,
        jerseyNumber: Number(editing.jerseyNumber),
        positionsShort: editing.positionsShort,
        age: Number(editing.age),
        dateOfBirth: editing.dateOfBirth || null,
        height: editing.height ? Number(editing.height) : null,
        weight: editing.weight ? Number(editing.weight) : null,
        preferredFoot: editing.preferredFoot,
        zone: editing.zone,
        team: editing.team,
        status: editing.status,
        joinedDate: editing.joinedDate || null,
        previousTeam: editing.previousTeam || null,
        photo: editing.photo || null,
        phone: editing.phone || null,
        guardianContact: editing.guardianContact || null,
        facebook: editing.facebook || null,
        instagram: editing.instagram || null,
        youtube: editing.youtube || null,
        fitnessRating: editing.fitnessRating
          ? Number(editing.fitnessRating)
          : null,
        trainingAttendance: editing.trainingAttendance
          ? Number(editing.trainingAttendance)
          : null,
        awards: editing.awardsText
          .split(",")
          .map((a) => a.trim())
          .filter(Boolean),
        statsLifetime: {
          matches: Number(editing.matches) || 0,
          goals: Number(editing.goals) || 0,
          assists: Number(editing.assists) || 0,
          yellowCards: Number(editing.yellowCards) || 0,
          redCards: Number(editing.redCards) || 0,
        },
        statsBySeason: editing.statsBySeason,
      });

      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }

      onNotify(editing.id ? "Player updated!" : "New player added!");
      setEditing(null);
      router.refresh();
    });
  }

  function handleQuickBump(id: number, field: "matches" | "goals" | "assists") {
    startTransition(async () => {
      const res = await quickBumpPlayerStat(id, field);
      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }
      onNotify(`+1 ${field.slice(0, -1)} recorded!`);
      router.refresh();
    });
  }

  function handleDelete(player: AdminPlayer) {
    if (!confirm(`Delete ${player.fullName} (#${player.jerseyNumber})?`)) return;
    startTransition(async () => {
      const res = await deletePlayer(player.id);
      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }
      onNotify(`${player.fullName} removed.`);
      if (editing?.id === player.id) setEditing(null);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-ink-muted" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, #, position, or phone..."
            className="pl-9 shadow-sm"
          />
        </div>
        <Button onClick={() => setEditing(createEmptyForm(nextJersey))}>
          <Plus className="h-4 w-4" />
          Add New Player
        </Button>
      </div>

      {/* Add / Edit Player Form (Snow White Panel) */}
      {editing && (
        <div ref={editFormRef} className="snow-panel scroll-mt-24 rounded-xl p-6">
          <div className="flex items-center justify-between border-b border-brand-snow-border pb-4">
            <div>
              <Badge variant="cobalt">
                {editing.id
                  ? `Editing Player #${editing.jerseyNumber}`
                  : "New Player"}
              </Badge>
              <h2 className="mt-2 font-heading text-2xl font-bold uppercase text-brand-ink">
                {editing.id
                  ? editing.fullName || "Edit Player"
                  : "Register Squad Player"}
              </h2>
            </div>
            <Button
              type="button"
              variant="ghostLight"
              size="icon"
              onClick={() => setEditing(null)}
              aria-label="Close form"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <form onSubmit={handleSave} className="mt-6 space-y-6">
            {/* Player Photo Upload Section */}
            <div className="flex flex-col gap-5 rounded-xl border border-brand-snow-border bg-brand-snow-soft p-4 sm:flex-row sm:items-center">
              <PlayerAvatar
                photo={editing.photo || null}
                fullName={editing.fullName || "Player"}
                jerseyNumber={Number(editing.jerseyNumber) || 0}
                size="lg"
              />
              <div className="flex-1 space-y-3">
                <div>
                  <h3 className="font-heading text-base font-bold uppercase text-brand-cobalt">
                    Player Portrait
                  </h3>
                  <p className="text-xs text-brand-ink-muted">
                    Upload a JPG, PNG, WebP, or AVIF photo (max 5 MB) or paste
                    an image URL.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <ImagePlus className="h-4 w-4 text-brand-lime" />
                    {uploading ? "Uploading..." : "Upload Photo"}
                  </Button>
                  {editing.photo && (
                    <Button
                      type="button"
                      variant="outlineLight"
                      size="sm"
                      onClick={() => setEditing({ ...editing, photo: "" })}
                    >
                      Remove Photo
                    </Button>
                  )}
                </div>

                <div>
                  <Input
                    value={editing.photo}
                    onChange={(e) =>
                      setEditing({ ...editing, photo: e.target.value })
                    }
                    placeholder="Or paste image URL (e.g. /uploads/players/... or https://...)"
                  />
                </div>
              </div>
            </div>

            {/* Bio & Contact fields */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2">
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Full Name *
                </label>
                <Input
                  required
                  value={editing.fullName}
                  onChange={(e) =>
                    setEditing({ ...editing, fullName: e.target.value })
                  }
                  placeholder="e.g. Tariq Ahmed"
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Nickname
                </label>
                <Input
                  value={editing.nickname}
                  onChange={(e) =>
                    setEditing({ ...editing, nickname: e.target.value })
                  }
                  placeholder="Optional"
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Jersey # *
                </label>
                <Input
                  type="number"
                  required
                  min={0}
                  value={editing.jerseyNumber}
                  onChange={(e) =>
                    setEditing({ ...editing, jerseyNumber: e.target.value })
                  }
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Contact Number
                </label>
                <Input
                  type="tel"
                  value={editing.phone}
                  onChange={(e) =>
                    setEditing({ ...editing, phone: e.target.value })
                  }
                  placeholder="01XXXXXXXXX"
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Guardian / Emergency Contact
                </label>
                <Input
                  type="tel"
                  value={editing.guardianContact}
                  onChange={(e) =>
                    setEditing({ ...editing, guardianContact: e.target.value })
                  }
                  placeholder="Optional"
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Age *
                </label>
                <Input
                  type="number"
                  required
                  min={10}
                  max={70}
                  value={editing.age}
                  onChange={(e) =>
                    setEditing({ ...editing, age: e.target.value })
                  }
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Height (cm)
                </label>
                <Input
                  type="number"
                  value={editing.height}
                  onChange={(e) =>
                    setEditing({ ...editing, height: e.target.value })
                  }
                  placeholder="e.g. 175"
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Weight (kg)
                </label>
                <Input
                  type="number"
                  value={editing.weight}
                  onChange={(e) =>
                    setEditing({ ...editing, weight: e.target.value })
                  }
                  placeholder="e.g. 68"
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Preferred Foot
                </label>
                <select
                  value={editing.preferredFoot}
                  onChange={(e) =>
                    setEditing({ ...editing, preferredFoot: e.target.value })
                  }
                  className="mt-1 flex h-10 w-full rounded-lg border border-brand-snow-border bg-white px-3 text-sm text-brand-ink focus:border-brand-cobalt focus:outline-none focus:ring-2 focus:ring-brand-lime/60"
                >
                  <option value="Right">Right</option>
                  <option value="Left">Left</option>
                  <option value="Both">Both</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Status
                </label>
                <select
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value })
                  }
                  className="mt-1 flex h-10 w-full rounded-lg border border-brand-snow-border bg-white px-3 text-sm text-brand-ink focus:border-brand-cobalt focus:outline-none focus:ring-2 focus:ring-brand-lime/60"
                >
                  <option value="Active">Active</option>
                  <option value="Injured">Injured</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Previous Team
                </label>
                <Input
                  value={editing.previousTeam}
                  onChange={(e) =>
                    setEditing({ ...editing, previousTeam: e.target.value })
                  }
                  placeholder="Optional"
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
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

              <div className="sm:col-span-2">
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Team
                </label>
                <Input
                  value={editing.team}
                  onChange={(e) =>
                    setEditing({ ...editing, team: e.target.value })
                  }
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Date of Birth
                </label>
                <Input
                  type="date"
                  value={editing.dateOfBirth}
                  onChange={(e) =>
                    setEditing({ ...editing, dateOfBirth: e.target.value })
                  }
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Joined Date
                </label>
                <Input
                  type="date"
                  value={editing.joinedDate}
                  onChange={(e) =>
                    setEditing({ ...editing, joinedDate: e.target.value })
                  }
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Fitness Rating (0–100)
                </label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={editing.fitnessRating}
                  onChange={(e) =>
                    setEditing({ ...editing, fitnessRating: e.target.value })
                  }
                  placeholder="e.g. 88"
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Training Attendance (%)
                </label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={editing.trainingAttendance}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      trainingAttendance: e.target.value,
                    })
                  }
                  placeholder="e.g. 92"
                  className="mt-1"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-4">
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Awards / Honors (comma-separated)
                </label>
                <Input
                  value={editing.awardsText}
                  onChange={(e) =>
                    setEditing({ ...editing, awardsText: e.target.value })
                  }
                  placeholder="e.g. Top Scorer 2025, Man of the Match vs Mirpur"
                  className="mt-1"
                />
              </div>
            </div>

            {/* Social Media Links */}
            <div className="rounded-xl border border-brand-snow-border bg-brand-snow-soft p-4">
              <h3 className="font-heading text-base font-bold uppercase text-brand-cobalt">
                Social Media Profiles
              </h3>
              <p className="mt-0.5 text-xs text-brand-ink-muted">
                Optional links displayed on the player&apos;s public profile page.
              </p>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-brand-ink-muted">
                    Facebook URL
                  </label>
                  <Input
                    type="url"
                    value={editing.facebook}
                    onChange={(e) =>
                      setEditing({ ...editing, facebook: e.target.value })
                    }
                    placeholder="https://facebook.com/username"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-brand-ink-muted">
                    Instagram URL
                  </label>
                  <Input
                    type="url"
                    value={editing.instagram}
                    onChange={(e) =>
                      setEditing({ ...editing, instagram: e.target.value })
                    }
                    placeholder="https://instagram.com/username"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-brand-ink-muted">
                    YouTube URL
                  </label>
                  <Input
                    type="url"
                    value={editing.youtube}
                    onChange={(e) =>
                      setEditing({ ...editing, youtube: e.target.value })
                    }
                    placeholder="https://youtube.com/@channel"
                    className="mt-1"
                  />
                </div>
              </div>
            </div>

            {/* Positions */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                Positions (first selected is primary)
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {ALL_POSITIONS.map((pos) => {
                  const active = editing.positionsShort.includes(pos);
                  return (
                    <button
                      type="button"
                      key={pos}
                      onClick={() => togglePosition(pos)}
                      className={`rounded-lg border px-3 py-1.5 font-heading text-xs font-bold uppercase tracking-wider transition ${
                        active
                          ? "border-brand-lime bg-brand-lime text-brand-ink shadow-sm"
                          : "border-brand-snow-border bg-white text-brand-ink-muted hover:border-brand-cobalt hover:text-brand-cobalt"
                      }`}
                    >
                      {pos}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Lifetime stats */}
            <div className="rounded-xl border border-brand-snow-border bg-brand-snow-soft p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-heading text-base font-bold uppercase text-brand-cobalt">
                  Lifetime Stats
                </h3>
                {editing.statsBySeason.length > 0 && (
                  <Button
                    type="button"
                    variant="outlineLight"
                    size="sm"
                    onClick={syncLifetimeFromSeasons}
                  >
                    Sum from Season Rows
                  </Button>
                )}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
                {(
                  [
                    { key: "matches", label: "Matches (MP)" },
                    { key: "goals", label: "Goals (G)" },
                    { key: "assists", label: "Assists (A)" },
                    { key: "yellowCards", label: "Yellow Cards" },
                    { key: "redCards", label: "Red Cards" },
                  ] as const
                ).map(({ key, label }) => (
                  <div key={key}>
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-brand-ink-muted">
                      {label}
                    </label>
                    <Input
                      type="number"
                      min={0}
                      value={editing[key]}
                      onChange={(e) =>
                        setEditing({ ...editing, [key]: e.target.value })
                      }
                      className="mt-1"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Season-by-season stats */}
            <div className="rounded-xl border border-brand-snow-border bg-brand-snow-soft p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-base font-bold uppercase text-brand-cobalt">
                  Season-by-Season Stats
                </h3>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      statsBySeason: [
                        ...editing.statsBySeason,
                        {
                          season: "2026",
                          competition: "Mohammadpur Zone League",
                          matches: 0,
                          goals: 0,
                          assists: 0,
                          yellowCards: 0,
                          redCards: 0,
                        },
                      ],
                    })
                  }
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Season
                </Button>
              </div>

              <div className="mt-3 space-y-3">
                {editing.statsBySeason.map((row, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-2 gap-2 rounded-lg border border-brand-snow-border bg-white p-3 sm:grid-cols-8"
                  >
                    <Input
                      value={row.season}
                      onChange={(e) => {
                        const next = [...editing.statsBySeason];
                        next[idx] = { ...row, season: e.target.value };
                        setEditing({ ...editing, statsBySeason: next });
                      }}
                      placeholder="Season"
                      aria-label="Season"
                    />
                    <Input
                      className="sm:col-span-2"
                      value={row.competition}
                      onChange={(e) => {
                        const next = [...editing.statsBySeason];
                        next[idx] = { ...row, competition: e.target.value };
                        setEditing({ ...editing, statsBySeason: next });
                      }}
                      placeholder="Competition"
                      aria-label="Competition"
                    />
                    {(
                      ["matches", "goals", "assists", "yellowCards", "redCards"] as const
                    ).map((field) => (
                      <div key={field} className="flex items-center gap-1">
                        <Input
                          type="number"
                          min={0}
                          value={row[field]}
                          onChange={(e) => {
                            const next = [...editing.statsBySeason];
                            next[idx] = {
                              ...row,
                              [field]: Number(e.target.value) || 0,
                            };
                            setEditing({ ...editing, statsBySeason: next });
                          }}
                          title={field}
                          aria-label={field}
                        />
                        {field === "redCards" && (
                          <button
                            type="button"
                            onClick={() =>
                              setEditing({
                                ...editing,
                                statsBySeason: editing.statsBySeason.filter(
                                  (_, i) => i !== idx
                                ),
                              })
                            }
                            aria-label="Remove season row"
                            className="shrink-0 rounded-md p-1.5 text-rose-600 hover:bg-rose-500/12"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                ))}
                {editing.statsBySeason.length > 0 && (
                  <p className="text-[11px] text-brand-ink-muted">
                    Columns: Season · Competition · MP · Goals · Assists · YC · RC
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3">
              <Button
                type="button"
                variant="outlineLight"
                onClick={() => setEditing(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending || uploading}>
                {isPending
                  ? "Saving..."
                  : editing.id
                  ? "Save Player Changes"
                  : "Create Player"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Players Table — Crisp Snow White Data Ledger with Cobalt Header */}
      <div className="snow-panel overflow-hidden rounded-xl">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] border-collapse text-xs">
            <thead>
              <tr className="bg-brand-cobalt-deep text-left font-heading text-[11px] uppercase tracking-wider text-brand-snow">
                <th className="px-4 py-3">Player</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Pos</th>
                <th className="px-4 py-3 text-center">Quick Stat Bump</th>
                <th className="px-4 py-3 text-right">MP</th>
                <th className="px-4 py-3 text-right">G</th>
                <th className="px-4 py-3 text-right">A</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-snow-border/80 bg-white">
              {filtered.map((p) => (
                <tr
                  key={p.id}
                  className="transition hover:bg-brand-snow-soft/80"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <PlayerAvatar
                        photo={p.photo}
                        fullName={p.fullName}
                        jerseyNumber={p.jerseyNumber}
                        size="sm"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-brand-ink">
                            {p.fullName}
                          </span>
                          <span className="font-heading text-xs font-bold text-brand-cobalt">
                            #{p.jerseyNumber}
                          </span>
                          {p.status !== "Active" && (
                            <Badge variant="loss" className="px-2 py-0 text-[10px]">
                              {p.status}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-brand-ink-muted">
                    {p.contact?.phone ? (
                      <a
                        href={`tel:${p.contact.phone}`}
                        className="inline-flex items-center gap-1.5 font-semibold text-brand-cobalt hover:text-brand-cobalt-bright"
                      >
                        <Phone className="h-3 w-3" />
                        {p.contact.phone}
                      </a>
                    ) : (
                      <span className="text-brand-ink-muted/45">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {p.positionsShort.map((pos) => (
                        <span
                          key={pos}
                          className="rounded bg-brand-cobalt px-1.5 py-0.5 font-heading text-[11px] font-bold text-brand-snow"
                        >
                          {pos}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleQuickBump(p.id, "matches")}
                        className="rounded border border-brand-snow-border bg-brand-snow-soft px-2 py-0.5 text-[11px] font-semibold text-brand-ink hover:border-brand-cobalt hover:bg-brand-cobalt hover:text-brand-snow disabled:opacity-50"
                      >
                        +1 MP
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleQuickBump(p.id, "goals")}
                        className="rounded border border-brand-lime-deep/50 bg-brand-lime px-2 py-0.5 text-[11px] font-bold text-brand-ink hover:bg-brand-lime-bright disabled:opacity-50"
                      >
                        +1 G
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleQuickBump(p.id, "assists")}
                        className="rounded border border-brand-cobalt/30 bg-brand-cobalt/12 px-2 py-0.5 text-[11px] font-bold text-brand-cobalt hover:bg-brand-cobalt hover:text-brand-snow disabled:opacity-50"
                      >
                        +1 A
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-brand-ink-muted">
                    {p.statsLifetime.matches}
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-brand-ink">
                    <span className="rounded bg-brand-lime/70 px-1.5 py-0.5">
                      {p.statsLifetime.goals}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-brand-cobalt">
                    {p.statsLifetime.assists}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/players/${p.id}`}
                        target="_blank"
                        aria-label={`View ${p.fullName}`}
                        className="rounded-lg p-1.5 text-brand-ink-muted hover:bg-brand-snow-soft hover:text-brand-cobalt"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setEditing(playerToForm(p))}
                        aria-label={`Edit ${p.fullName}`}
                        className="rounded-lg p-1.5 text-brand-cobalt hover:bg-brand-cobalt/12"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleDelete(p)}
                        aria-label={`Delete ${p.fullName}`}
                        className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-500/12"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

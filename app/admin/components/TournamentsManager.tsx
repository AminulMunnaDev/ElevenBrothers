"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  CheckSquare,
  Crown,
  Pencil,
  Plus,
  Search,
  Square,
  Trash2,
  Trophy,
  Users,
  X,
} from "lucide-react";
import type { MatchPlayerEvent } from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  deleteTournament,
  deleteTournamentMatch,
  deleteTournamentTeam,
  saveTournament,
  saveTournamentMatch,
  saveTournamentTeam,
} from "../actions";
import type { VenueOption } from "./FixturesManager";

export type AdminTournament = {
  id: number;
  name: string;
  zone: string;
  season: string;
  format: string;
  status: string;
  startDate: string;
  description: string | null;
};

export type AdminTournamentTeam = {
  id: number;
  tournamentId: number;
  name: string;
  color: string;
  captainPlayerId: number | null;
  playerIds: number[];
};

export type AdminTournamentMatch = {
  id: number;
  tournamentId: number;
  stage: string;
  matchDate: string;
  matchTime: string;
  venueId: number | null;
  teamAId: number;
  teamBId: number;
  status: string;
  scoreA: number | null;
  scoreB: number | null;
  mvpPlayerId: number | null;
  events: MatchPlayerEvent[];
  statsSynced: boolean;
};

export type RosterPlayerOption = {
  id: number;
  fullName: string;
  jerseyNumber: number;
  positionShort: string;
  zone: string;
};

const TEAM_COLORS = [
  { label: "Cobalt Blue", value: "#0047AB" },
  { label: "Solar Gold", value: "#F5B82E" },
  { label: "Crimson Red", value: "#DC2626" },
  { label: "Emerald Green", value: "#059669" },
  { label: "Obsidian Black", value: "#181C24" },
  { label: "Royal Purple", value: "#7C3AED" },
];

export default function TournamentsManager({
  tournaments,
  teams,
  matches,
  players,
  venues,
  defaultZone,
  onNotify,
}: {
  tournaments: AdminTournament[];
  teams: AdminTournamentTeam[];
  matches: AdminTournamentMatch[];
  players: RosterPlayerOption[];
  venues: VenueOption[];
  defaultZone: string;
  onNotify: (msg: string, tone?: "success" | "error") => void;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [selectedTournamentId, setSelectedTournamentId] = useState<number | null>(
    tournaments[0]?.id ?? null
  );

  // Tournament form state
  const [editingTournament, setEditingTournament] = useState<{
    id?: number;
    name: string;
    zone: string;
    season: string;
    format: string;
    status: "upcoming" | "active" | "completed";
    startDate: string;
    description: string;
  } | null>(null);

  // Team form state
  const [editingTeam, setEditingTeam] = useState<{
    id?: number;
    tournamentId: number;
    name: string;
    color: string;
    captainPlayerId: string;
    playerIds: number[];
  } | null>(null);
  const [playerSearch, setPlayerSearch] = useState("");

  // Match form state
  const [editingMatch, setEditingMatch] = useState<{
    id?: number;
    tournamentId: number;
    stage: string;
    matchDate: string;
    matchTime: string;
    venueId: string;
    teamAId: string;
    teamBId: string;
    status: "upcoming" | "completed";
    scoreA: string;
    scoreB: string;
    mvpPlayerId: string;
    events: MatchPlayerEvent[];
    syncCareerStats: boolean;
    alreadySynced: boolean;
  } | null>(null);

  const activeTournament =
    tournaments.find((t) => t.id === selectedTournamentId) ??
    tournaments[0] ??
    null;

  const activeTeams = useMemo(
    () =>
      activeTournament
        ? teams.filter((t) => t.tournamentId === activeTournament.id)
        : [],
    [teams, activeTournament]
  );

  const activeMatches = useMemo(
    () =>
      activeTournament
        ? matches
            .filter((m) => m.tournamentId === activeTournament.id)
            .sort((a, b) => b.matchDate.localeCompare(a.matchDate))
        : [],
    [matches, activeTournament]
  );

  const playerById = useMemo(
    () => new Map(players.map((p) => [p.id, p])),
    [players]
  );
  const teamById = useMemo(
    () => new Map(activeTeams.map((t) => [t.id, t])),
    [activeTeams]
  );

  const filteredRoster = useMemo(() => {
    const q = playerSearch.trim().toLowerCase();
    if (!q) return players;
    return players.filter(
      (p) =>
        p.fullName.toLowerCase().includes(q) ||
        String(p.jerseyNumber).includes(q) ||
        p.positionShort.toLowerCase().includes(q)
    );
  }, [players, playerSearch]);

  // Live points table calculation
  const standings = useMemo(() => {
    const rows = activeTeams.map((team) => ({
      team,
      played: 0,
      w: 0,
      d: 0,
      l: 0,
      gf: 0,
      ga: 0,
      gd: 0,
      pts: 0,
    }));
    const byId = new Map(rows.map((r) => [r.team.id, r]));

    for (const m of activeMatches) {
      if (m.status !== "completed" || m.scoreA == null || m.scoreB == null) {
        continue;
      }
      const a = byId.get(m.teamAId);
      const b = byId.get(m.teamBId);
      if (!a || !b) continue;
      a.played++;
      b.played++;
      a.gf += m.scoreA;
      a.ga += m.scoreB;
      b.gf += m.scoreB;
      b.ga += m.scoreA;
      if (m.scoreA > m.scoreB) {
        a.w++;
        a.pts += 3;
        b.l++;
      } else if (m.scoreB > m.scoreA) {
        b.w++;
        b.pts += 3;
        a.l++;
      } else {
        a.d++;
        b.d++;
        a.pts += 1;
        b.pts += 1;
      }
    }

    for (const r of rows) r.gd = r.gf - r.ga;
    return rows.sort((x, y) => y.pts - x.pts || y.gd - x.gd || y.gf - x.gf);
  }, [activeTeams, activeMatches]);

  function handleSaveTournament(e: React.FormEvent) {
    e.preventDefault();
    if (!editingTournament) return;
    startTransition(async () => {
      const res = await saveTournament(editingTournament);
      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }
      onNotify(
        editingTournament.id ? "Tournament updated!" : "Tournament created!"
      );
      if (res.data?.id) setSelectedTournamentId(res.data.id);
      setEditingTournament(null);
      router.refresh();
    });
  }

  function handleDeleteTournament(t: AdminTournament) {
    if (!confirm(`Delete tournament "${t.name}" and all its teams & matches?`)) {
      return;
    }
    startTransition(async () => {
      const res = await deleteTournament(t.id);
      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }
      onNotify("Tournament deleted.");
      if (selectedTournamentId === t.id) setSelectedTournamentId(null);
      router.refresh();
    });
  }

  function handleSaveTeam(e: React.FormEvent) {
    e.preventDefault();
    if (!editingTeam) return;
    startTransition(async () => {
      const res = await saveTournamentTeam({
        id: editingTeam.id,
        tournamentId: editingTeam.tournamentId,
        name: editingTeam.name,
        color: editingTeam.color,
        captainPlayerId: editingTeam.captainPlayerId
          ? Number(editingTeam.captainPlayerId)
          : null,
        playerIds: editingTeam.playerIds,
      });
      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }
      onNotify(editingTeam.id ? "Team updated!" : "Team added to tournament!");
      setEditingTeam(null);
      setPlayerSearch("");
      router.refresh();
    });
  }

  function handleDeleteTeam(t: AdminTournamentTeam) {
    if (!confirm(`Remove team "${t.name}" from tournament?`)) return;
    startTransition(async () => {
      const res = await deleteTournamentTeam(t.id);
      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }
      onNotify("Team removed.");
      router.refresh();
    });
  }

  function handleSaveMatch(e: React.FormEvent) {
    e.preventDefault();
    if (!editingMatch) return;
    startTransition(async () => {
      const res = await saveTournamentMatch({
        id: editingMatch.id,
        tournamentId: editingMatch.tournamentId,
        stage: editingMatch.stage,
        matchDate: editingMatch.matchDate,
        matchTime: editingMatch.matchTime,
        venueId: editingMatch.venueId ? Number(editingMatch.venueId) : null,
        teamAId: Number(editingMatch.teamAId),
        teamBId: Number(editingMatch.teamBId),
        status: editingMatch.status,
        scoreA:
          editingMatch.status === "completed"
            ? Number(editingMatch.scoreA) || 0
            : null,
        scoreB:
          editingMatch.status === "completed"
            ? Number(editingMatch.scoreB) || 0
            : null,
        mvpPlayerId: editingMatch.mvpPlayerId
          ? Number(editingMatch.mvpPlayerId)
          : null,
        events: editingMatch.events,
        syncCareerStats: editingMatch.syncCareerStats,
      });
      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }
      onNotify(
        editingMatch.id
          ? "Match & player stats updated!"
          : "Tournament match saved!"
      );
      setEditingMatch(null);
      router.refresh();
    });
  }

  function handleDeleteMatch(m: AdminTournamentMatch) {
    if (!confirm("Delete this tournament match?")) return;
    startTransition(async () => {
      const res = await deleteTournamentMatch(m.id);
      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }
      onNotify("Match deleted.");
      router.refresh();
    });
  }

  // Players available for match events (only players from Team A & Team B)
  const matchEligiblePlayers = useMemo(() => {
    if (!editingMatch) return [];
    const teamA = teamById.get(Number(editingMatch.teamAId));
    const teamB = teamById.get(Number(editingMatch.teamBId));
    const list: Array<{ player: RosterPlayerOption; side: "A" | "B"; teamName: string }> = [];
    if (teamA) {
      for (const pid of teamA.playerIds) {
        const p = playerById.get(pid);
        if (p) list.push({ player: p, side: "A", teamName: teamA.name });
      }
    }
    if (teamB) {
      for (const pid of teamB.playerIds) {
        const p = playerById.get(pid);
        if (p) list.push({ player: p, side: "B", teamName: teamB.name });
      }
    }
    return list;
  }, [editingMatch, teamById, playerById]);

  return (
    <div className="space-y-6">
      {/* Top Bar: Tournament Selector + Create Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {tournaments.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedTournamentId(t.id)}
              className={`rounded-lg border px-3.5 py-2 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                activeTournament?.id === t.id
                  ? "border-brand-lime bg-brand-lime text-brand-ink shadow-xs"
                  : "border-brand-snow/20 bg-brand-cobalt-deep/80 text-brand-snow hover:border-brand-lime"
              }`}
            >
              {t.name} ({t.season})
            </button>
          ))}
        </div>

        <Button
          onClick={() =>
            setEditingTournament({
              name: "",
              zone: defaultZone,
              season: String(new Date().getFullYear()),
              format: "8v8",
              status: "active",
              startDate: new Date().toISOString().slice(0, 10),
              description: "",
            })
          }
        >
          <Plus className="h-4 w-4" />
          New Tournament
        </Button>
      </div>

      {/* Create / Edit Tournament Form */}
      {editingTournament && (
        <div className="snow-panel rounded-xl p-6">
          <div className="flex items-center justify-between border-b border-brand-snow-border pb-4">
            <h2 className="font-heading text-2xl font-bold uppercase text-brand-ink">
              {editingTournament.id ? "Edit Tournament" : "Create Tournament"}
            </h2>
            <Button
              type="button"
              variant="ghostLight"
              size="icon"
              onClick={() => setEditingTournament(null)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <form
            onSubmit={handleSaveTournament}
            className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <div className="sm:col-span-2">
              <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                Tournament Name *
              </label>
              <Input
                required
                value={editingTournament.name}
                onChange={(e) =>
                  setEditingTournament({
                    ...editingTournament,
                    name: e.target.value,
                  })
                }
                placeholder="e.g. Mohammadpur Premier Cup 2026"
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                Zone
              </label>
              <Input
                value={editingTournament.zone}
                onChange={(e) =>
                  setEditingTournament({
                    ...editingTournament,
                    zone: e.target.value,
                  })
                }
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                Start Date *
              </label>
              <Input
                type="date"
                required
                value={editingTournament.startDate}
                onChange={(e) =>
                  setEditingTournament({
                    ...editingTournament,
                    startDate: e.target.value,
                  })
                }
                className="mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                Format
              </label>
              <select
                value={editingTournament.format}
                onChange={(e) =>
                  setEditingTournament({
                    ...editingTournament,
                    format: e.target.value,
                  })
                }
                className="mt-1 flex h-10 w-full rounded-lg border border-brand-snow-border bg-white px-3 text-sm text-brand-ink"
              >
                <option value="8v8">8v8</option>
                <option value="7v7">7v7</option>
                <option value="6v6">6v6</option>
                <option value="11v11">11v11</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                Status
              </label>
              <select
                value={editingTournament.status}
                onChange={(e) =>
                  setEditingTournament({
                    ...editingTournament,
                    status: e.target.value as "upcoming" | "active" | "completed",
                  })
                }
                className="mt-1 flex h-10 w-full rounded-lg border border-brand-snow-border bg-white px-3 text-sm text-brand-ink"
              >
                <option value="upcoming">Upcoming</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                Description (Optional)
              </label>
              <Input
                value={editingTournament.description}
                onChange={(e) =>
                  setEditingTournament({
                    ...editingTournament,
                    description: e.target.value,
                  })
                }
                placeholder="Official intra-club cup using registered players..."
                className="mt-1"
              />
            </div>
            <div className="flex justify-end gap-2 sm:col-span-2 lg:col-span-3">
              <Button
                type="button"
                variant="outlineLight"
                onClick={() => setEditingTournament(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving..." : "Save Tournament"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {!activeTournament ? (
        <div className="snow-panel rounded-xl p-10 text-center">
          <Trophy className="mx-auto h-8 w-8 text-brand-cobalt" />
          <p className="mt-2 font-heading text-xl font-bold text-brand-ink">
            No Tournaments Created Yet
          </p>
          <p className="mt-1 text-sm text-brand-ink-muted">
            Click &ldquo;New Tournament&rdquo; above to create a multi-team cup
            using registered players.
          </p>
        </div>
      ) : (
        <>
          {/* Active Tournament Header */}
          <div className="snow-panel flex flex-wrap items-center justify-between gap-4 rounded-xl p-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="default">{activeTournament.status}</Badge>
                <Badge variant="cobalt">
                  {activeTournament.zone} · {activeTournament.format}
                </Badge>
              </div>
              <h2 className="mt-2 font-heading text-2xl font-bold uppercase text-brand-ink">
                {activeTournament.name}
              </h2>
              {activeTournament.description && (
                <p className="mt-0.5 text-xs text-brand-ink-muted">
                  {activeTournament.description}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() =>
                  setEditingTeam({
                    tournamentId: activeTournament.id,
                    name: "",
                    color: TEAM_COLORS[activeTeams.length % TEAM_COLORS.length].value,
                    captainPlayerId: "",
                    playerIds: [],
                  })
                }
              >
                <Users className="h-3.5 w-3.5" />
                Add Team
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={activeTeams.length < 2}
                onClick={() =>
                  setEditingMatch({
                    tournamentId: activeTournament.id,
                    stage: "Group Stage",
                    matchDate: new Date().toISOString().slice(0, 10),
                    matchTime: "9:00 PM",
                    venueId: venues[0]?.id ? String(venues[0].id) : "",
                    teamAId: String(activeTeams[0]?.id ?? ""),
                    teamBId: String(activeTeams[1]?.id ?? ""),
                    status: "upcoming",
                    scoreA: "0",
                    scoreB: "0",
                    mvpPlayerId: "",
                    events: [],
                    syncCareerStats: true,
                    alreadySynced: false,
                  })
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Add Match
              </Button>
              <Button
                type="button"
                variant="outlineLight"
                size="sm"
                onClick={() =>
                  setEditingTournament({
                    id: activeTournament.id,
                    name: activeTournament.name,
                    zone: activeTournament.zone,
                    season: activeTournament.season,
                    format: activeTournament.format,
                    status: activeTournament.status as
                      | "upcoming"
                      | "active"
                      | "completed",
                    startDate: activeTournament.startDate,
                    description: activeTournament.description ?? "",
                  })
                }
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <button
                type="button"
                onClick={() => handleDeleteTournament(activeTournament)}
                className="rounded-lg p-2 text-rose-600 hover:bg-rose-500/12"
                aria-label="Delete tournament"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Add / Edit Tournament Team Form (Registered Players Only) */}
          {editingTeam && (
            <div className="snow-panel rounded-xl p-6">
              <div className="flex items-center justify-between border-b border-brand-snow-border pb-4">
                <h3 className="font-heading text-xl font-bold uppercase text-brand-ink">
                  {editingTeam.id ? "Edit Tournament Team" : "Add Tournament Team"}
                </h3>
                <Button
                  type="button"
                  variant="ghostLight"
                  size="icon"
                  onClick={() => setEditingTeam(null)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <form onSubmit={handleSaveTeam} className="mt-5 space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                      Team Name *
                    </label>
                    <Input
                      required
                      value={editingTeam.name}
                      onChange={(e) =>
                        setEditingTeam({ ...editingTeam, name: e.target.value })
                      }
                      placeholder="e.g. Mohammadpur Titans"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                      Kit Color
                    </label>
                    <select
                      value={editingTeam.color}
                      onChange={(e) =>
                        setEditingTeam({ ...editingTeam, color: e.target.value })
                      }
                      className="mt-1 flex h-10 w-full rounded-lg border border-brand-snow-border bg-white px-3 text-sm text-brand-ink"
                    >
                      {TEAM_COLORS.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                      Team Captain
                    </label>
                    <select
                      value={editingTeam.captainPlayerId}
                      onChange={(e) =>
                        setEditingTeam({
                          ...editingTeam,
                          captainPlayerId: e.target.value,
                        })
                      }
                      className="mt-1 flex h-10 w-full rounded-lg border border-brand-snow-border bg-white px-3 text-sm text-brand-ink"
                    >
                      <option value="">None</option>
                      {editingTeam.playerIds.map((pid) => {
                        const p = playerById.get(pid);
                        if (!p) return null;
                        return (
                          <option key={pid} value={pid}>
                            #{p.jerseyNumber} {p.fullName}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>

                {/* Registered Players Multi-Select */}
                <div className="rounded-xl border border-brand-snow-border bg-brand-snow-soft p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-heading text-sm font-bold uppercase text-brand-cobalt">
                      Select Registered Players ({editingTeam.playerIds.length}{" "}
                      selected)
                    </p>
                    <div className="relative w-full max-w-xs">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-brand-ink-muted" />
                      <Input
                        value={playerSearch}
                        onChange={(e) => setPlayerSearch(e.target.value)}
                        placeholder="Filter registered players..."
                        className="h-8 pl-8 text-xs"
                      />
                    </div>
                  </div>

                  <div className="mt-3 grid max-h-60 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
                    {filteredRoster.map((p) => {
                      const checked = editingTeam.playerIds.includes(p.id);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() =>
                            setEditingTeam((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    playerIds: checked
                                      ? prev.playerIds.filter((x) => x !== p.id)
                                      : [...prev.playerIds, p.id],
                                  }
                                : prev
                            )
                          }
                          className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs transition cursor-pointer ${
                            checked
                              ? "border-brand-cobalt bg-brand-cobalt text-brand-snow"
                              : "border-brand-snow-border bg-white text-brand-ink hover:border-brand-cobalt"
                          }`}
                        >
                          {checked ? (
                            <CheckSquare className="h-4 w-4 shrink-0 text-brand-lime" />
                          ) : (
                            <Square className="h-4 w-4 shrink-0 text-brand-ink-muted/60" />
                          )}
                          <span className="truncate font-semibold">
                            #{p.jerseyNumber} {p.fullName}
                          </span>
                          <span className="ml-auto text-[10px] opacity-75">
                            {p.positionShort}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outlineLight"
                    onClick={() => setEditingTeam(null)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isPending}>
                    {isPending ? "Saving..." : "Save Team"}
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* Add / Edit Tournament Match + Pro Player Stats Logger */}
          {editingMatch && (
            <div className="snow-panel rounded-xl p-6">
              <div className="flex items-center justify-between border-b border-brand-snow-border pb-4">
                <h3 className="font-heading text-xl font-bold uppercase text-brand-ink">
                  {editingMatch.id
                    ? "Edit Match & Control Stats"
                    : "Schedule Tournament Match"}
                </h3>
                <Button
                  type="button"
                  variant="ghostLight"
                  size="icon"
                  onClick={() => setEditingMatch(null)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <form onSubmit={handleSaveMatch} className="mt-5 space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                      Stage / Round
                    </label>
                    <Input
                      value={editingMatch.stage}
                      onChange={(e) =>
                        setEditingMatch({ ...editingMatch, stage: e.target.value })
                      }
                      placeholder="Group Stage / Semi-Final / Final"
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                      Date *
                    </label>
                    <Input
                      type="date"
                      required
                      value={editingMatch.matchDate}
                      onChange={(e) =>
                        setEditingMatch({
                          ...editingMatch,
                          matchDate: e.target.value,
                        })
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                      Kickoff Time
                    </label>
                    <Input
                      value={editingMatch.matchTime}
                      onChange={(e) =>
                        setEditingMatch({
                          ...editingMatch,
                          matchTime: e.target.value,
                        })
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                      Status
                    </label>
                    <select
                      value={editingMatch.status}
                      onChange={(e) =>
                        setEditingMatch({
                          ...editingMatch,
                          status: e.target.value as "upcoming" | "completed",
                        })
                      }
                      className="mt-1 flex h-10 w-full rounded-lg border border-brand-snow-border bg-white px-3 text-sm text-brand-ink"
                    >
                      <option value="upcoming">Upcoming</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                      Team A *
                    </label>
                    <select
                      value={editingMatch.teamAId}
                      onChange={(e) =>
                        setEditingMatch({
                          ...editingMatch,
                          teamAId: e.target.value,
                        })
                      }
                      className="mt-1 flex h-10 w-full rounded-lg border border-brand-snow-border bg-white px-3 text-sm text-brand-ink"
                    >
                      {activeTeams.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                      Team B *
                    </label>
                    <select
                      value={editingMatch.teamBId}
                      onChange={(e) =>
                        setEditingMatch({
                          ...editingMatch,
                          teamBId: e.target.value,
                        })
                      }
                      className="mt-1 flex h-10 w-full rounded-lg border border-brand-snow-border bg-white px-3 text-sm text-brand-ink"
                    >
                      {activeTeams.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                      Venue
                    </label>
                    <select
                      value={editingMatch.venueId}
                      onChange={(e) =>
                        setEditingMatch({
                          ...editingMatch,
                          venueId: e.target.value,
                        })
                      }
                      className="mt-1 flex h-10 w-full rounded-lg border border-brand-snow-border bg-white px-3 text-sm text-brand-ink"
                    >
                      <option value="">Select venue</option>
                      {venues.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {editingMatch.status === "completed" && (
                  <div className="space-y-4 rounded-xl border-2 border-brand-cobalt/30 bg-brand-snow-soft p-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                          {teamById.get(Number(editingMatch.teamAId))?.name ??
                            "Team A"}{" "}
                          Goals
                        </label>
                        <Input
                          type="number"
                          min={0}
                          value={editingMatch.scoreA}
                          onChange={(e) =>
                            setEditingMatch({
                              ...editingMatch,
                              scoreA: e.target.value,
                            })
                          }
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                          {teamById.get(Number(editingMatch.teamBId))?.name ??
                            "Team B"}{" "}
                          Goals
                        </label>
                        <Input
                          type="number"
                          min={0}
                          value={editingMatch.scoreB}
                          onChange={(e) =>
                            setEditingMatch({
                              ...editingMatch,
                              scoreB: e.target.value,
                            })
                          }
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                          Man of the Match (MVP)
                        </label>
                        <select
                          value={editingMatch.mvpPlayerId}
                          onChange={(e) =>
                            setEditingMatch({
                              ...editingMatch,
                              mvpPlayerId: e.target.value,
                            })
                          }
                          className="mt-1 flex h-10 w-full rounded-lg border border-brand-snow-border bg-white px-3 text-sm text-brand-ink"
                        >
                          <option value="">None</option>
                          {matchEligiblePlayers.map(({ player, teamName }) => (
                            <option key={player.id} value={player.id}>
                              #{player.jerseyNumber} {player.fullName} ({teamName})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Player Events (Goals, Assists, YC, RC) */}
                    <div>
                      <div className="flex items-center justify-between">
                        <p className="font-heading text-sm font-bold uppercase text-brand-cobalt">
                          Player Match Stats (Goals · Assists · Cards)
                        </p>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          disabled={matchEligiblePlayers.length === 0}
                          onClick={() => {
                            const first = matchEligiblePlayers[0];
                            if (!first) return;
                            setEditingMatch({
                              ...editingMatch,
                              events: [
                                ...editingMatch.events,
                                {
                                  playerId: first.player.id,
                                  teamSide: first.side,
                                  goals: 1,
                                  assists: 0,
                                  yellowCards: 0,
                                  redCards: 0,
                                },
                              ],
                            });
                          }}
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add Player Stat
                        </Button>
                      </div>

                      <div className="mt-3 space-y-2">
                        {editingMatch.events.map((ev, idx) => (
                          <div
                            key={idx}
                            className="grid grid-cols-2 gap-2 rounded-lg border border-brand-snow-border bg-white p-2.5 sm:grid-cols-7"
                          >
                            <select
                              className="h-9 rounded-md border border-brand-snow-border bg-white px-2 text-xs text-brand-ink sm:col-span-2"
                              value={ev.playerId}
                              onChange={(e) => {
                                const pid = Number(e.target.value);
                                const found = matchEligiblePlayers.find(
                                  (m) => m.player.id === pid
                                );
                                const next = [...editingMatch.events];
                                next[idx] = {
                                  ...ev,
                                  playerId: pid,
                                  teamSide: found?.side ?? "A",
                                };
                                setEditingMatch({ ...editingMatch, events: next });
                              }}
                            >
                              {matchEligiblePlayers.map(({ player, teamName }) => (
                                <option key={player.id} value={player.id}>
                                  #{player.jerseyNumber} {player.fullName} (
                                  {teamName})
                                </option>
                              ))}
                            </select>
                            {(
                              [
                                { k: "goals", label: "G" },
                                { k: "assists", label: "A" },
                                { k: "yellowCards", label: "YC" },
                                { k: "redCards", label: "RC" },
                              ] as const
                            ).map(({ k, label }) => (
                              <Input
                                key={k}
                                type="number"
                                min={0}
                                value={ev[k]}
                                title={label}
                                placeholder={label}
                                onChange={(e) => {
                                  const next = [...editingMatch.events];
                                  next[idx] = {
                                    ...ev,
                                    [k]: Number(e.target.value) || 0,
                                  };
                                  setEditingMatch({
                                    ...editingMatch,
                                    events: next,
                                  });
                                }}
                                className="h-9 text-xs"
                              />
                            ))}
                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={() =>
                                  setEditingMatch({
                                    ...editingMatch,
                                    events: editingMatch.events.filter(
                                      (_, i) => i !== idx
                                    ),
                                  })
                                }
                                className="rounded p-1.5 text-rose-600 hover:bg-rose-500/12"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {!editingMatch.alreadySynced ? (
                      <label className="flex items-center gap-2 text-xs font-semibold text-brand-ink">
                        <input
                          type="checkbox"
                          checked={editingMatch.syncCareerStats}
                          onChange={(e) =>
                            setEditingMatch({
                              ...editingMatch,
                              syncCareerStats: e.target.checked,
                            })
                          }
                          className="h-4 w-4 accent-brand-cobalt"
                        />
                        Auto-sync appearances, goals, assists &amp; cards into
                        each player&apos;s official career stats
                      </label>
                    ) : (
                      <p className="text-xs font-semibold text-brand-cobalt">
                        Career stats already synced for this match.
                      </p>
                    )}
                  </div>
                )}

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outlineLight"
                    onClick={() => setEditingMatch(null)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isPending}>
                    {isPending ? "Saving..." : "Save Match"}
                  </Button>
                </div>
              </form>
            </div>
          )}

          {/* Teams Grid & Live Standings */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Teams List */}
            <div className="space-y-3 lg:col-span-5">
              <h3 className="font-heading text-lg font-bold uppercase text-brand-snow">
                Tournament Teams ({activeTeams.length})
              </h3>
              {activeTeams.length === 0 ? (
                <div className="snow-panel rounded-xl p-6 text-center text-xs text-brand-ink-muted">
                  Click &ldquo;Add Team&rdquo; to draft registered players into
                  tournament squads.
                </div>
              ) : (
                activeTeams.map((t) => {
                  const cap = t.captainPlayerId
                    ? playerById.get(t.captainPlayerId)
                    : null;
                  return (
                    <div key={t.id} className="snow-panel rounded-xl p-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-4 w-4 rounded-full border border-black/20"
                            style={{ backgroundColor: t.color }}
                          />
                          <h4 className="font-heading text-lg font-bold text-brand-ink">
                            {t.name}
                          </h4>
                          <Badge variant="outlineLight">
                            {t.playerIds.length} players
                          </Badge>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setEditingTeam({
                                id: t.id,
                                tournamentId: t.tournamentId,
                                name: t.name,
                                color: t.color,
                                captainPlayerId: t.captainPlayerId
                                  ? String(t.captainPlayerId)
                                  : "",
                                playerIds: [...t.playerIds],
                              })
                            }
                            className="rounded p-1.5 text-brand-cobalt hover:bg-brand-cobalt/12"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteTeam(t)}
                            className="rounded p-1.5 text-rose-600 hover:bg-rose-500/12"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      {cap && (
                        <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-brand-cobalt">
                          <Crown className="h-3 w-3 text-brand-lime-deep" />
                          Captain: #{cap.jerseyNumber} {cap.fullName}
                        </p>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Standings Table */}
            <div className="space-y-3 lg:col-span-7">
              <h3 className="font-heading text-lg font-bold uppercase text-brand-snow">
                Live Points Table
              </h3>
              <div className="snow-panel overflow-x-auto rounded-xl">
                <table className="w-full min-w-[440px] border-collapse text-xs">
                  <thead>
                    <tr className="bg-brand-cobalt-deep text-brand-snow">
                      <th className="px-3 py-2.5 text-left font-heading uppercase">
                        #
                      </th>
                      <th className="px-3 py-2.5 text-left font-heading uppercase">
                        Team
                      </th>
                      <th className="px-2 py-2.5 text-right font-heading">P</th>
                      <th className="px-2 py-2.5 text-right font-heading">W</th>
                      <th className="px-2 py-2.5 text-right font-heading">D</th>
                      <th className="px-2 py-2.5 text-right font-heading">L</th>
                      <th className="px-2 py-2.5 text-right font-heading">GD</th>
                      <th className="px-3 py-2.5 text-right font-heading text-brand-lime">
                        PTS
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-brand-snow-border bg-white">
                    {standings.map((row, idx) => (
                      <tr key={row.team.id}>
                        <td className="px-3 py-2.5 font-bold text-brand-ink-muted">
                          {idx + 1}
                        </td>
                        <td className="px-3 py-2.5 font-semibold text-brand-ink">
                          <span className="inline-flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 rounded-full"
                              style={{ backgroundColor: row.team.color }}
                            />
                            {row.team.name}
                          </span>
                        </td>
                        <td className="px-2 py-2.5 text-right">{row.played}</td>
                        <td className="px-2 py-2.5 text-right">{row.w}</td>
                        <td className="px-2 py-2.5 text-right">{row.d}</td>
                        <td className="px-2 py-2.5 text-right">{row.l}</td>
                        <td className="px-2 py-2.5 text-right">
                          {row.gd > 0 ? `+${row.gd}` : row.gd}
                        </td>
                        <td className="px-3 py-2.5 text-right font-heading text-sm font-bold text-brand-cobalt">
                          {row.pts}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Matches List */}
          <div className="space-y-3">
            <h3 className="font-heading text-lg font-bold uppercase text-brand-snow">
              Tournament Matches ({activeMatches.length})
            </h3>
            <div className="snow-panel divide-y divide-brand-snow-border overflow-hidden rounded-xl">
              {activeMatches.length === 0 ? (
                <p className="p-6 text-center text-xs text-brand-ink-muted">
                  No matches scheduled yet. Add at least 2 teams, then click
                  &ldquo;Add Match&rdquo;.
                </p>
              ) : (
                activeMatches.map((m) => {
                  const tA = teamById.get(m.teamAId);
                  const tB = teamById.get(m.teamBId);
                  return (
                    <div
                      key={m.id}
                      className="flex flex-col gap-3 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant={
                              m.status === "completed" ? "win" : "cobalt"
                            }
                          >
                            {m.stage}
                          </Badge>
                          <span className="font-heading text-lg font-bold text-brand-ink">
                            {tA?.name ?? "Team A"}{" "}
                            {m.status === "completed" ? (
                              <span className="mx-1 text-brand-cobalt">
                                {m.scoreA} &ndash; {m.scoreB}
                              </span>
                            ) : (
                              <span className="mx-1 text-brand-ink-muted">
                                vs
                              </span>
                            )}{" "}
                            {tB?.name ?? "Team B"}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-brand-ink-muted">
                          {m.matchDate} &middot; {m.matchTime}
                          {m.events.length > 0 && (
                            <> &middot; {m.events.length} player stat entries</>
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            setEditingMatch({
                              id: m.id,
                              tournamentId: m.tournamentId,
                              stage: m.stage,
                              matchDate: m.matchDate,
                              matchTime: m.matchTime,
                              venueId: m.venueId ? String(m.venueId) : "",
                              teamAId: String(m.teamAId),
                              teamBId: String(m.teamBId),
                              status:
                                m.status === "completed"
                                  ? "completed"
                                  : "upcoming",
                              scoreA: String(m.scoreA ?? 0),
                              scoreB: String(m.scoreB ?? 0),
                              mvpPlayerId: m.mvpPlayerId
                                ? String(m.mvpPlayerId)
                                : "",
                              events: m.events.map((e) => ({ ...e })),
                              syncCareerStats: !m.statsSynced,
                              alreadySynced: m.statsSynced,
                            })
                          }
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          {m.status === "upcoming"
                            ? "Score & Stats"
                            : "Edit Stats"}
                        </Button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMatch(m)}
                          className="rounded-lg p-2 text-rose-600 hover:bg-rose-500/12"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

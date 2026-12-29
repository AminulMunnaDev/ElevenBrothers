"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Search, Trash2, Users, X } from "lucide-react";
import type { MatchPlayerEvent } from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { deleteWeeklyGame, saveWeeklyGame } from "../actions";
import type { VenueOption } from "./FixturesManager";
import type { RosterPlayerOption } from "./TournamentsManager";

export type AdminWeeklyGame = {
  id: number;
  title: string;
  zone: string;
  matchDate: string;
  matchTime: string;
  venueId: number | null;
  teamAName: string;
  teamBName: string;
  teamAPlayerIds: number[];
  teamBPlayerIds: number[];
  status: string;
  scoreA: number | null;
  scoreB: number | null;
  mvpPlayerId: number | null;
  events: MatchPlayerEvent[];
  notes: string | null;
};

type WeeklyForm = {
  id?: number;
  title: string;
  zone: string;
  matchDate: string;
  matchTime: string;
  venueId: string;
  teamAName: string;
  teamBName: string;
  teamAPlayerIds: number[];
  teamBPlayerIds: number[];
  status: "upcoming" | "completed";
  scoreA: string;
  scoreB: string;
  mvpPlayerId: string;
  events: MatchPlayerEvent[];
  notes: string;
};

export default function WeeklyGamesManager({
  games,
  players,
  venues,
  defaultZone,
  onNotify,
}: {
  games: AdminWeeklyGame[];
  players: RosterPlayerOption[];
  venues: VenueOption[];
  defaultZone: string;
  onNotify: (msg: string, tone?: "success" | "error") => void;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<WeeklyForm | null>(null);
  const [search, setSearch] = useState("");
  const [isPending, startTransition] = useTransition();

  const playerById = useMemo(
    () => new Map(players.map((p) => [p.id, p])),
    [players]
  );

  // Zone-exclusive registered players for the active form's zone
  const zonePlayers = useMemo(() => {
    const z = (editing?.zone || defaultZone).trim().toLowerCase();
    const list = players.filter((p) => p.zone.toLowerCase() === z);
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (p) =>
        p.fullName.toLowerCase().includes(q) ||
        String(p.jerseyNumber).includes(q) ||
        p.positionShort.toLowerCase().includes(q)
    );
  }, [players, editing?.zone, defaultZone, search]);

  const draftedPlayers = useMemo(() => {
    if (!editing) return [];
    const list: Array<{ player: RosterPlayerOption; side: "A" | "B" }> = [];
    for (const id of editing.teamAPlayerIds) {
      const p = playerById.get(id);
      if (p) list.push({ player: p, side: "A" });
    }
    for (const id of editing.teamBPlayerIds) {
      const p = playerById.get(id);
      if (p) list.push({ player: p, side: "B" });
    }
    return list;
  }, [editing, playerById]);

  function toggleSide(playerId: number, side: "A" | "B") {
    if (!editing) return;
    if (side === "A") {
      const inA = editing.teamAPlayerIds.includes(playerId);
      if (!inA && editing.teamAPlayerIds.length >= 8) {
        onNotify("Team A already has 8 players (8v8 max).", "error");
        return;
      }
      setEditing({
        ...editing,
        teamAPlayerIds: inA
          ? editing.teamAPlayerIds.filter((id) => id !== playerId)
          : [...editing.teamAPlayerIds, playerId],
        teamBPlayerIds: editing.teamBPlayerIds.filter((id) => id !== playerId),
      });
    } else {
      const inB = editing.teamBPlayerIds.includes(playerId);
      if (!inB && editing.teamBPlayerIds.length >= 8) {
        onNotify("Team B already has 8 players (8v8 max).", "error");
        return;
      }
      setEditing({
        ...editing,
        teamBPlayerIds: inB
          ? editing.teamBPlayerIds.filter((id) => id !== playerId)
          : [...editing.teamBPlayerIds, playerId],
        teamAPlayerIds: editing.teamAPlayerIds.filter((id) => id !== playerId),
      });
    }
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    startTransition(async () => {
      const res = await saveWeeklyGame({
        id: editing.id,
        title: editing.title,
        zone: editing.zone,
        matchDate: editing.matchDate,
        matchTime: editing.matchTime,
        venueId: editing.venueId ? Number(editing.venueId) : null,
        teamAName: editing.teamAName,
        teamBName: editing.teamBName,
        teamAPlayerIds: editing.teamAPlayerIds,
        teamBPlayerIds: editing.teamBPlayerIds,
        status: editing.status,
        scoreA:
          editing.status === "completed" ? Number(editing.scoreA) || 0 : null,
        scoreB:
          editing.status === "completed" ? Number(editing.scoreB) || 0 : null,
        mvpPlayerId: editing.mvpPlayerId ? Number(editing.mvpPlayerId) : null,
        events: editing.events,
        notes: editing.notes || null,
      });

      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }
      onNotify(editing.id ? "Weekly 8v8 updated!" : "Weekly 8v8 game created!");
      setEditing(null);
      setSearch("");
      router.refresh();
    });
  }

  function handleDelete(g: AdminWeeklyGame) {
    if (!confirm(`Delete "${g.title}"?`)) return;
    startTransition(async () => {
      const res = await deleteWeeklyGame(g.id);
      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }
      onNotify("Weekly 8v8 game removed.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-brand-snow/80">
          Organize weekly 8 vs 8 matches using only registered players from the
          same zone (max 8 per side).
        </p>
        <Button
          onClick={() =>
            setEditing({
              title: `Thursday Night 8v8 — Week ${games.length + 1}`,
              zone: defaultZone,
              matchDate: new Date().toISOString().slice(0, 10),
              matchTime: "9:00 PM",
              venueId: venues[0]?.id ? String(venues[0].id) : "",
              teamAName: "Cobalt Blue 8",
              teamBName: "Solar Gold 8",
              teamAPlayerIds: [],
              teamBPlayerIds: [],
              status: "upcoming",
              scoreA: "0",
              scoreB: "0",
              mvpPlayerId: "",
              events: [],
              notes: "",
            })
          }
        >
          <Plus className="h-4 w-4" />
          New Weekly 8v8 Game
        </Button>
      </div>

      {editing && (
        <div className="snow-panel rounded-xl p-6">
          <div className="flex items-center justify-between border-b border-brand-snow-border pb-4">
            <div>
              <Badge variant="default">8 vs 8 Zone Match</Badge>
              <h2 className="mt-2 font-heading text-2xl font-bold uppercase text-brand-ink">
                {editing.id ? "Edit Weekly 8v8 Game" : "Create Weekly 8v8 Game"}
              </h2>
            </div>
            <Button
              type="button"
              variant="ghostLight"
              size="icon"
              onClick={() => setEditing(null)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <form onSubmit={handleSave} className="mt-5 space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2">
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Match Title *
                </label>
                <Input
                  required
                  value={editing.title}
                  onChange={(e) =>
                    setEditing({ ...editing, title: e.target.value })
                  }
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Zone *
                </label>
                <Input
                  required
                  value={editing.zone}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      zone: e.target.value,
                      teamAPlayerIds: [],
                      teamBPlayerIds: [],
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
                  value={editing.status}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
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
                  Date *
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
                  Time
                </label>
                <Input
                  value={editing.matchTime}
                  onChange={(e) =>
                    setEditing({ ...editing, matchTime: e.target.value })
                  }
                  className="mt-1"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Venue
                </label>
                <select
                  value={editing.venueId}
                  onChange={(e) =>
                    setEditing({ ...editing, venueId: e.target.value })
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
              <div className="sm:col-span-2">
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Team A Name (Home Kit)
                </label>
                <Input
                  value={editing.teamAName}
                  onChange={(e) =>
                    setEditing({ ...editing, teamAName: e.target.value })
                  }
                  className="mt-1"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Team B Name (Away Kit)
                </label>
                <Input
                  value={editing.teamBName}
                  onChange={(e) =>
                    setEditing({ ...editing, teamBName: e.target.value })
                  }
                  className="mt-1"
                />
              </div>
            </div>

            {/* 8 vs 8 Zone-Exclusive Draft Board */}
            <div className="rounded-xl border-2 border-brand-cobalt/30 bg-brand-snow-soft p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-heading text-sm font-bold uppercase text-brand-cobalt">
                    Draft {editing.zone} Players:
                  </span>
                  <Badge variant="cobalt">
                    {editing.teamAName}: {editing.teamAPlayerIds.length} / 8
                  </Badge>
                  <Badge variant="default">
                    {editing.teamBName}: {editing.teamBPlayerIds.length} / 8
                  </Badge>
                </div>
                <div className="relative w-full max-w-xs">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-brand-ink-muted" />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={`Search ${editing.zone} players...`}
                    className="h-8 pl-8 text-xs"
                  />
                </div>
              </div>

              <div className="mt-3 grid max-h-64 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
                {zonePlayers.map((p) => {
                  const inA = editing.teamAPlayerIds.includes(p.id);
                  const inB = editing.teamBPlayerIds.includes(p.id);
                  return (
                    <div
                      key={p.id}
                      className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                        inA
                          ? "border-brand-cobalt bg-brand-cobalt/12"
                          : inB
                          ? "border-brand-lime-deep bg-brand-lime/25"
                          : "border-brand-snow-border bg-white"
                      }`}
                    >
                      <span className="truncate font-semibold text-brand-ink">
                        #{p.jerseyNumber} {p.fullName}{" "}
                        <span className="text-[10px] text-brand-ink-muted">
                          ({p.positionShort})
                        </span>
                      </span>
                      <div className="flex shrink-0 gap-1">
                        <button
                          type="button"
                          onClick={() => toggleSide(p.id, "A")}
                          className={`rounded px-2 py-0.5 font-heading text-[11px] font-bold transition cursor-pointer ${
                            inA
                              ? "bg-brand-cobalt text-brand-snow"
                              : "border border-brand-snow-border bg-brand-snow-soft text-brand-ink hover:border-brand-cobalt"
                          }`}
                        >
                          A
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSide(p.id, "B")}
                          className={`rounded px-2 py-0.5 font-heading text-[11px] font-bold transition cursor-pointer ${
                            inB
                              ? "bg-brand-lime text-brand-ink"
                              : "border border-brand-snow-border bg-brand-snow-soft text-brand-ink hover:border-brand-lime-deep"
                          }`}
                        >
                          B
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Completed Score + MVP + Player Goals/Assists */}
            {editing.status === "completed" && (
              <div className="space-y-4 rounded-xl border border-brand-snow-border bg-brand-snow-soft p-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                      {editing.teamAName} Score
                    </label>
                    <Input
                      type="number"
                      min={0}
                      value={editing.scoreA}
                      onChange={(e) =>
                        setEditing({ ...editing, scoreA: e.target.value })
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                      {editing.teamBName} Score
                    </label>
                    <Input
                      type="number"
                      min={0}
                      value={editing.scoreB}
                      onChange={(e) =>
                        setEditing({ ...editing, scoreB: e.target.value })
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                      MVP (Man of the Match)
                    </label>
                    <select
                      value={editing.mvpPlayerId}
                      onChange={(e) =>
                        setEditing({ ...editing, mvpPlayerId: e.target.value })
                      }
                      className="mt-1 flex h-10 w-full rounded-lg border border-brand-snow-border bg-white px-3 text-sm text-brand-ink"
                    >
                      <option value="">None</option>
                      {draftedPlayers.map(({ player, side }) => (
                        <option key={player.id} value={player.id}>
                          #{player.jerseyNumber} {player.fullName} (Team {side})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <p className="font-heading text-sm font-bold uppercase text-brand-cobalt">
                      Goalscorers &amp; Assists
                    </p>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={draftedPlayers.length === 0}
                      onClick={() => {
                        const first = draftedPlayers[0];
                        if (!first) return;
                        setEditing({
                          ...editing,
                          events: [
                            ...editing.events,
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
                      Add Scorer
                    </Button>
                  </div>

                  <div className="mt-2.5 space-y-2">
                    {editing.events.map((ev, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-2 gap-2 rounded-lg border border-brand-snow-border bg-white p-2.5 sm:grid-cols-7"
                      >
                        <select
                          className="h-9 rounded-md border border-brand-snow-border bg-white px-2 text-xs text-brand-ink sm:col-span-2"
                          value={ev.playerId}
                          onChange={(e) => {
                            const pid = Number(e.target.value);
                            const found = draftedPlayers.find(
                              (d) => d.player.id === pid
                            );
                            const next = [...editing.events];
                            next[idx] = {
                              ...ev,
                              playerId: pid,
                              teamSide: found?.side ?? "A",
                            };
                            setEditing({ ...editing, events: next });
                          }}
                        >
                          {draftedPlayers.map(({ player, side }) => (
                            <option key={player.id} value={player.id}>
                              #{player.jerseyNumber} {player.fullName} (Team{" "}
                              {side})
                            </option>
                          ))}
                        </select>
                        {(
                          ["goals", "assists", "yellowCards", "redCards"] as const
                        ).map((field) => (
                          <Input
                            key={field}
                            type="number"
                            min={0}
                            value={ev[field]}
                            title={field}
                            onChange={(e) => {
                              const next = [...editing.events];
                              next[idx] = {
                                ...ev,
                                [field]: Number(e.target.value) || 0,
                              };
                              setEditing({ ...editing, events: next });
                            }}
                            className="h-9 text-xs"
                          />
                        ))}
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() =>
                              setEditing({
                                ...editing,
                                events: editing.events.filter((_, i) => i !== idx),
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
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outlineLight"
                onClick={() => setEditing(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving..." : "Save Weekly 8v8"}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Existing Weekly Games List */}
      <div className="snow-panel divide-y divide-brand-snow-border overflow-hidden rounded-xl">
        {games.length === 0 ? (
          <div className="p-10 text-center">
            <Users className="mx-auto h-8 w-8 text-brand-cobalt" />
            <p className="mt-2 font-heading text-xl font-bold text-brand-ink">
              No Weekly 8v8 Games Yet
            </p>
            <p className="mt-1 text-sm text-brand-ink-muted">
              Click &ldquo;New Weekly 8v8 Game&rdquo; to draft 8 vs 8 players
              from {defaultZone} Zone.
            </p>
          </div>
        ) : (
          games.map((g) => (
            <div
              key={g.id}
              className="flex flex-col gap-3 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={g.status === "completed" ? "win" : "cobalt"}>
                    {g.zone} 8v8
                  </Badge>
                  <span className="font-heading text-lg font-bold text-brand-ink">
                    {g.title}
                  </span>
                </div>
                <p className="mt-1 text-xs text-brand-ink-muted">
                  {g.matchDate} &middot; {g.matchTime} &middot;{" "}
                  <span className="font-semibold text-brand-cobalt">
                    {g.teamAName} ({g.teamAPlayerIds.length})
                  </span>{" "}
                  {g.status === "completed"
                    ? `${g.scoreA} – ${g.scoreB}`
                    : "vs"}{" "}
                  <span className="font-semibold text-brand-ink">
                    {g.teamBName} ({g.teamBPlayerIds.length})
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setEditing({
                      id: g.id,
                      title: g.title,
                      zone: g.zone,
                      matchDate: g.matchDate,
                      matchTime: g.matchTime,
                      venueId: g.venueId ? String(g.venueId) : "",
                      teamAName: g.teamAName,
                      teamBName: g.teamBName,
                      teamAPlayerIds: [...g.teamAPlayerIds],
                      teamBPlayerIds: [...g.teamBPlayerIds],
                      status:
                        g.status === "completed" ? "completed" : "upcoming",
                      scoreA: String(g.scoreA ?? 0),
                      scoreB: String(g.scoreB ?? 0),
                      mvpPlayerId: g.mvpPlayerId ? String(g.mvpPlayerId) : "",
                      events: g.events.map((e) => ({ ...e })),
                      notes: g.notes ?? "",
                    })
                  }
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit / Draft
                </Button>
                <button
                  type="button"
                  onClick={() => handleDelete(g)}
                  className="rounded-lg p-2 text-rose-600 hover:bg-rose-500/12"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

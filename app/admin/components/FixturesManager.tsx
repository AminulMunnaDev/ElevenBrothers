"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { deleteFixture, saveFixture } from "../actions";

export type AdminFixture = {
  id: number;
  date: string;
  time: string;
  opponentZone: string;
  opponentName: string;
  venueId: number | null;
  status: string;
  scoreFor: number | null;
  scoreAgainst: number | null;
  result: string | null;
};

export type VenueOption = {
  id: number;
  name: string;
};

type FixtureForm = {
  id?: number;
  date: string;
  time: string;
  opponentName: string;
  opponentZone: string;
  venueId: string;
  status: "upcoming" | "completed";
  scoreFor: string;
  scoreAgainst: string;
};

const emptyFixture = (defaultVenueId?: number): FixtureForm => ({
  date: new Date().toISOString().slice(0, 10),
  time: "9:00 PM",
  opponentName: "",
  opponentZone: "Mirpur",
  venueId: defaultVenueId ? String(defaultVenueId) : "",
  status: "upcoming",
  scoreFor: "0",
  scoreAgainst: "0",
});

export default function FixturesManager({
  fixtures,
  venues,
  onNotify,
}: {
  fixtures: AdminFixture[];
  venues: VenueOption[];
  onNotify: (msg: string, tone?: "success" | "error") => void;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<FixtureForm | null>(null);
  const [isPending, startTransition] = useTransition();

  const venueNameById = new Map(venues.map((v) => [v.id, v.name]));
  const sorted = [...fixtures].sort((a, b) => b.date.localeCompare(a.date));

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;

    startTransition(async () => {
      const res = await saveFixture({
        id: editing.id,
        date: editing.date,
        time: editing.time,
        opponentName: editing.opponentName,
        opponentZone: editing.opponentZone,
        venueId: editing.venueId ? Number(editing.venueId) : null,
        status: editing.status,
        scoreFor:
          editing.status === "completed" ? Number(editing.scoreFor) || 0 : null,
        scoreAgainst:
          editing.status === "completed"
            ? Number(editing.scoreAgainst) || 0
            : null,
      });

      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }

      onNotify(editing.id ? "Fixture updated!" : "Fixture added!");
      setEditing(null);
      router.refresh();
    });
  }

  function handleDelete(f: AdminFixture) {
    if (!confirm(`Delete match vs ${f.opponentName} on ${f.date}?`)) return;
    startTransition(async () => {
      const res = await deleteFixture(f.id);
      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }
      onNotify("Fixture deleted.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-brand-snow/80">
          Schedule upcoming matches or record final scores (W/D/L is calculated
          automatically).
        </p>
        <Button onClick={() => setEditing(emptyFixture(venues[0]?.id))}>
          <Plus className="h-4 w-4" />
          Add Fixture
        </Button>
      </div>

      {editing && (
        <div className="snow-panel rounded-xl p-6">
          <div className="flex items-center justify-between border-b border-brand-snow-border pb-4">
            <h2 className="font-heading text-2xl font-bold uppercase text-brand-ink">
              {editing.id ? "Edit Match / Record Score" : "Schedule New Match"}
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
            className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                Date *
              </label>
              <Input
                type="date"
                required
                value={editing.date}
                onChange={(e) =>
                  setEditing({ ...editing, date: e.target.value })
                }
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                Kickoff Time *
              </label>
              <Input
                required
                value={editing.time}
                onChange={(e) =>
                  setEditing({ ...editing, time: e.target.value })
                }
                placeholder="9:00 PM"
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                Opponent Name *
              </label>
              <Input
                required
                value={editing.opponentName}
                onChange={(e) =>
                  setEditing({ ...editing, opponentName: e.target.value })
                }
                placeholder="e.g. Mirpur United"
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                Opponent Zone *
              </label>
              <Input
                required
                value={editing.opponentZone}
                onChange={(e) =>
                  setEditing({ ...editing, opponentZone: e.target.value })
                }
                placeholder="e.g. Mirpur"
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                Venue / Field
              </label>
              <select
                value={editing.venueId}
                onChange={(e) =>
                  setEditing({ ...editing, venueId: e.target.value })
                }
                className="mt-1 flex h-10 w-full rounded-lg border border-brand-snow-border bg-white px-3 text-sm text-brand-ink focus:border-brand-cobalt focus:outline-none focus:ring-2 focus:ring-brand-lime/60"
              >
                <option value="">No venue selected</option>
                {venues.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                Match Status
              </label>
              <select
                value={editing.status}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    status: e.target.value as "upcoming" | "completed",
                  })
                }
                className="mt-1 flex h-10 w-full rounded-lg border border-brand-snow-border bg-white px-3 text-sm text-brand-ink focus:border-brand-cobalt focus:outline-none focus:ring-2 focus:ring-brand-lime/60"
              >
                <option value="upcoming">Upcoming</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            {editing.status === "completed" && (
              <>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                    11 Brothers Goals
                  </label>
                  <Input
                    type="number"
                    min={0}
                    value={editing.scoreFor}
                    onChange={(e) =>
                      setEditing({ ...editing, scoreFor: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                    Opponent Goals
                  </label>
                  <Input
                    type="number"
                    min={0}
                    value={editing.scoreAgainst}
                    onChange={(e) =>
                      setEditing({ ...editing, scoreAgainst: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>
              </>
            )}

            <div className="flex justify-end gap-3 sm:col-span-2 lg:col-span-4">
              <Button
                type="button"
                variant="outlineLight"
                onClick={() => setEditing(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving..." : "Save Fixture"}
              </Button>
            </div>
          </form>
        </div>
      )}

      <div className="snow-panel divide-y divide-brand-snow-border overflow-hidden rounded-xl">
        {sorted.map((f) => (
          <div
            key={f.id}
            className="flex flex-col gap-3 px-5 py-4 transition hover:bg-brand-snow-soft sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {f.status === "completed" ? (
                  <Badge
                    variant={
                      f.result === "W"
                        ? "win"
                        : f.result === "D"
                        ? "draw"
                        : "loss"
                    }
                  >
                    FT &middot; {f.scoreFor}&ndash;{f.scoreAgainst} ({f.result})
                  </Badge>
                ) : (
                  <Badge variant="cobalt">Upcoming</Badge>
                )}
                <span className="font-heading text-lg font-bold text-brand-ink">
                  vs {f.opponentName}
                </span>
                <span className="text-xs text-brand-ink-muted">
                  ({f.opponentZone})
                </span>
              </div>
              <p className="mt-1 text-xs text-brand-ink-muted">
                {f.date} &middot; {f.time}
                {f.venueId && venueNameById.get(f.venueId) && (
                  <> &middot; {venueNameById.get(f.venueId)}</>
                )}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() =>
                  setEditing({
                    id: f.id,
                    date: f.date,
                    time: f.time,
                    opponentName: f.opponentName,
                    opponentZone: f.opponentZone,
                    venueId: f.venueId ? String(f.venueId) : "",
                    status:
                      f.status === "completed" ? "completed" : "upcoming",
                    scoreFor: String(f.scoreFor ?? 0),
                    scoreAgainst: String(f.scoreAgainst ?? 0),
                  })
                }
              >
                <Pencil className="h-3.5 w-3.5" />
                {f.status === "upcoming" ? "Edit / Score" : "Edit"}
              </Button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleDelete(f)}
                className="rounded-lg p-2 text-rose-600 hover:bg-rose-500/12"
                aria-label="Delete fixture"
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

"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  createColumnHelper,
  flexRender,
  type SortingState,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { motion } from "motion/react";
import { LayoutGrid, Phone, Search, Table2, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import PlayerAvatar from "../components/PlayerAvatar";
import TiltPlayerCard from "../components/TiltPlayerCard";

type Player = {
  id: number;
  fullName: string;
  nickname: string | null;
  jerseyNumber: number;
  positions: string[];
  positionsShort: string[];
  positionShort: string;
  status: string;
  photo: string | null;
  leadershipRole?: "captain" | "vice_captain" | null;
  contact: {
    phone: string | null;
    guardianContact: string | null;
    nid: string | null;
  };
  statsLifetime: {
    matches: number;
    goals: number;
    assists: number;
    yellowCards: number;
    redCards: number;
  };
};

const ALL_POSITIONS = ["GK", "CB", "LB", "RB", "DM", "CM", "AM", "LW", "RW", "CF"];

const positionColor: Record<string, string> = {
  GK: "bg-brand-cobalt-deep text-brand-lime",
  CB: "bg-brand-cobalt text-brand-snow",
  LB: "bg-brand-cobalt text-brand-snow",
  RB: "bg-brand-cobalt text-brand-snow",
  DM: "bg-brand-cobalt-bright text-brand-snow",
  CM: "bg-brand-cobalt-bright text-brand-snow",
  AM: "bg-brand-cobalt-mid text-brand-snow",
  LW: "bg-brand-cobalt-mid text-brand-snow",
  RW: "bg-brand-cobalt-mid text-brand-snow",
  CF: "bg-brand-lime text-brand-ink",
};

const columnHelper = createColumnHelper<Player>();
const ROW_HEIGHT = 64;

const columns = [
  columnHelper.accessor("jerseyNumber", {
    header: "#",
    cell: (info) => (
      <span className="font-heading text-base font-bold text-brand-cobalt">
        {info.getValue()}
      </span>
    ),
    size: 55,
  }),
  columnHelper.accessor("fullName", {
    header: "Player",
    cell: (info) => {
      const p = info.row.original;
      return (
        <div className="flex items-center gap-3">
          <PlayerAvatar
            photo={p.photo}
            fullName={p.fullName}
            jerseyNumber={p.jerseyNumber}
            size="sm"
          />
          <div>
            <Link
              href={`/players/${p.id}`}
              className="font-semibold text-brand-ink transition hover:text-brand-cobalt"
            >
              {p.nickname ?? p.fullName}
            </Link>
            {p.leadershipRole === "captain" && (
              <span
                title="Zone Captain"
                className="ml-2 inline-flex items-center rounded bg-brand-lime px-1.5 py-0.5 font-heading text-[10px] font-bold uppercase tracking-wider text-brand-ink"
              >
                C
              </span>
            )}
            {p.leadershipRole === "vice_captain" && (
              <span
                title="Vice Captain"
                className="ml-2 inline-flex items-center rounded bg-brand-cobalt-deep px-1.5 py-0.5 font-heading text-[10px] font-bold uppercase tracking-wider text-brand-lime"
              >
                VC
              </span>
            )}
            {p.status !== "Active" && (
              <span className="ml-2 rounded-full border border-rose-500/35 bg-rose-500/12 px-2 py-0.5 text-[10px] font-semibold uppercase text-rose-600">
                {p.status}
              </span>
            )}
          </div>
        </div>
      );
    },
  }),
  columnHelper.accessor("positionShort", {
    header: "Position",
    cell: (info) => (
      <div className="flex flex-wrap gap-1">
        {info.row.original.positionsShort.map((pos) => (
          <span
            key={pos}
            className={`inline-block rounded-md px-2 py-0.5 font-heading text-xs font-bold ${
              positionColor[pos] ?? "bg-brand-cobalt text-brand-snow"
            }`}
          >
            {pos}
          </span>
        ))}
      </div>
    ),
  }),
  columnHelper.accessor((row) => row.contact?.phone ?? "", {
    id: "contact",
    header: "Contact",
    cell: (info) => {
      const phone = info.getValue();
      if (!phone) {
        return <span className="text-xs text-brand-ink-muted/50">—</span>;
      }
      return (
        <a
          href={`tel:${phone}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-cobalt transition hover:text-brand-cobalt-bright"
        >
          <Phone className="h-3 w-3" />
          {phone}
        </a>
      );
    },
  }),
  columnHelper.accessor((row) => row.statsLifetime.matches, {
    id: "matches",
    header: "MP",
    cell: (info) => (
      <span className="font-medium text-brand-ink-muted">{info.getValue()}</span>
    ),
    size: 55,
  }),
  columnHelper.accessor((row) => row.statsLifetime.goals, {
    id: "goals",
    header: "G",
    cell: (info) => (
      <span className="rounded-md bg-brand-lime/70 px-2 py-0.5 font-heading font-bold text-brand-ink">
        {info.getValue()}
      </span>
    ),
    size: 55,
  }),
  columnHelper.accessor((row) => row.statsLifetime.assists, {
    id: "assists",
    header: "A",
    cell: (info) => (
      <span className="font-bold text-brand-cobalt">{info.getValue()}</span>
    ),
    size: 55,
  }),
];

export default function PlayerTable({ players }: { players: Player[] }) {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "jerseyNumber", desc: false },
  ]);
  const [posFilters, setPosFilters] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");

  function togglePosFilter(pos: string) {
    setPosFilters((prev) =>
      prev.includes(pos) ? prev.filter((p) => p !== pos) : [...prev, pos]
    );
  }

  const filteredData = useMemo(() => {
    let result = players;

    if (posFilters.length > 0) {
      result = result.filter((p) =>
        p.positionsShort.some((pos) => posFilters.includes(pos))
      );
    }

    const q = search.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (p) =>
          p.fullName.toLowerCase().includes(q) ||
          (p.nickname && p.nickname.toLowerCase().includes(q)) ||
          (p.contact?.phone && p.contact.phone.toLowerCase().includes(q)) ||
          String(p.jerseyNumber).includes(q)
      );
    }

    return result;
  }, [players, posFilters, search]);

  const table = useReactTable({
    data: filteredData,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const rows = table.getRowModel().rows;

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollContainerRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10,
  });

  const virtualRows = rowVirtualizer.getVirtualItems();
  const totalHeight = rowVirtualizer.getTotalSize();
  const paddingTop = virtualRows.length > 0 ? virtualRows[0].start : 0;
  const paddingBottom =
    virtualRows.length > 0
      ? totalHeight - virtualRows[virtualRows.length - 1].end
      : 0;

  return (
    <div className="mt-8">
      {/* Top toolbar: search + view toggle */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-ink-muted" />
          <Input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, jersey #, or phone..."
            className="pl-9 pr-9 shadow-sm"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-brand-ink-muted transition hover:text-brand-ink"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Motion spring view toggle */}
        <div className="inline-flex w-fit items-center gap-1 rounded-xl border border-brand-snow/20 bg-brand-cobalt-deep/80 p-1">
          {(
            [
              { id: "table", label: "Table", Icon: Table2 },
              { id: "cards", label: "3D Cards", Icon: LayoutGrid },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = viewMode === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setViewMode(id)}
                className={`relative inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                  active
                    ? "text-brand-ink"
                    : "text-brand-snow/75 hover:text-brand-snow"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="players-view-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-brand-lime"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Position filter bar */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => setPosFilters([])}
          className={`rounded-lg border px-3 py-1.5 text-xs font-bold uppercase tracking-wide transition ${
            posFilters.length === 0
              ? "border-brand-lime bg-brand-lime text-brand-ink shadow-[0_0_16px_rgba(245,184,46,0.34)]"
              : "border-brand-snow/20 bg-brand-cobalt-deep/65 text-brand-snow/80 hover:border-brand-snow/50 hover:text-brand-snow"
          }`}
        >
          All ({players.length})
        </motion.button>
        {ALL_POSITIONS.map((pos) => {
          const count = players.filter((p) =>
            p.positionsShort.includes(pos)
          ).length;
          if (count === 0) return null;
          const active = posFilters.includes(pos);
          return (
            <motion.button
              type="button"
              key={pos}
              whileTap={{ scale: 0.96 }}
              onClick={() => togglePosFilter(pos)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold uppercase tracking-wide transition ${
                active
                  ? "border-brand-lime bg-brand-lime text-brand-ink shadow-[0_0_14px_rgba(245,184,46,0.36)]"
                  : "border-brand-snow/20 bg-brand-cobalt-deep/65 text-brand-snow/80 hover:border-brand-snow/50 hover:text-brand-snow"
              }`}
            >
              {pos} ({count})
            </motion.button>
          );
        })}
      </div>

      <p className="mt-3 text-xs text-brand-snow/70">
        Showing {rows.length} of {players.length} players
        {posFilters.length > 0 && <> &middot; filtered by {posFilters.join(", ")}</>}
      </p>

      {viewMode === "cards" ? (
        rows.length === 0 ? (
          <div className="mt-4 rounded-2xl snow-panel px-4 py-14 text-center text-sm text-brand-ink-muted">
            No players found. Try a different search or clear the position
            filters.
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((row) => (
              <TiltPlayerCard key={row.original.id} player={row.original} />
            ))}
          </div>
        )
      ) : (
        /* Virtualized Snow White table with Cobalt Blue sticky header */
        <div className="mt-4 overflow-hidden rounded-2xl snow-panel">
          <div
            ref={scrollContainerRef}
            data-lenis-prevent
            className="h-[600px] overflow-auto overscroll-contain"
          >
            <table className="w-full min-w-[760px] table-fixed border-collapse text-sm">
              <colgroup>
                <col className="w-[72px]" />
                <col className="w-[30%]" />
                <col className="w-[18%]" />
                <col className="w-[22%]" />
                <col className="w-[76px]" />
                <col className="w-[72px]" />
                <col className="w-[72px]" />
              </colgroup>
              <thead className="sticky top-0 z-10 bg-brand-cobalt-deep text-brand-snow shadow-sm">
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => {
                      const align = ["matches", "goals", "assists"].includes(
                        header.id
                      )
                        ? "text-right"
                        : "text-left";
                      const sortDir = header.column.getIsSorted();
                      return (
                        <th
                          key={header.id}
                          onClick={header.column.getToggleSortingHandler()}
                          className={`cursor-pointer select-none px-4 py-3.5 font-heading text-xs font-semibold uppercase tracking-wider transition hover:text-brand-lime ${align}`}
                        >
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                                header.column.columnDef.header,
                                header.getContext()
                              )}
                          {sortDir && (
                            <span className="ml-1 text-brand-lime">
                              {sortDir === "asc" ? "▲" : "▼"}
                            </span>
                          )}
                        </th>
                      );
                    })}
                  </tr>
                ))}
              </thead>

              <tbody>
                {rows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={columns.length}
                      className="px-4 py-12 text-center text-sm text-brand-ink-muted"
                    >
                      No players found. Try a different search or clear the
                      position filters.
                    </td>
                  </tr>
                ) : (
                  <>
                    {paddingTop > 0 && (
                      <tr style={{ height: paddingTop }} aria-hidden>
                        <td colSpan={columns.length} />
                      </tr>
                    )}
                    {virtualRows.map((virtualRow) => {
                      const row = rows[virtualRow.index];
                      return (
                        <tr
                          key={row.id}
                          style={{ height: ROW_HEIGHT }}
                          className={`border-b border-brand-snow-border/70 transition-colors ${
                            virtualRow.index % 2 === 0
                              ? "bg-white"
                              : "bg-brand-snow-soft/65"
                          } hover:bg-brand-lime/18`}
                        >
                          {row.getVisibleCells().map((cell) => {
                            const align = [
                              "matches",
                              "goals",
                              "assists",
                            ].includes(cell.column.id)
                              ? "text-right"
                              : "text-left";
                            return (
                              <td
                                key={cell.id}
                                className={`truncate px-4 py-3 ${align}`}
                              >
                                {flexRender(
                                  cell.column.columnDef.cell,
                                  cell.getContext()
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                    {paddingBottom > 0 && (
                      <tr style={{ height: paddingBottom }} aria-hidden>
                        <td colSpan={columns.length} />
                      </tr>
                    )}
                  </>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

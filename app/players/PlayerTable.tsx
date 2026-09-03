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

type Player = {
  id: number;
  fullName: string;
  nickname: string | null;
  jerseyNumber: number;
  positions: string[];
  positionsShort: string[];
  positionShort: string;
  status: string;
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
  GK: "bg-brand-gold-dark",
  CB: "bg-brand-blue",
  LB: "bg-brand-blue",
  RB: "bg-brand-blue",
  DM: "bg-brand-blue-light",
  CM: "bg-brand-blue-light",
  AM: "bg-brand-navy",
  LW: "bg-brand-navy",
  RW: "bg-brand-navy",
  CF: "bg-brand-gold",
};

const columnHelper = createColumnHelper<Player>();
const ROW_HEIGHT = 56; // px — must match the fixed row height used below

const columns = [
  columnHelper.accessor("jerseyNumber", {
    header: "#",
    cell: (info) => (
      <span className="font-heading font-bold text-brand-navy-dark/60">
        {info.getValue()}
      </span>
    ),
    size: 60,
  }),
  columnHelper.accessor("fullName", {
    header: "Player",
    cell: (info) => {
      const p = info.row.original;
      return (
        <>
          <Link
            href={`/players/${p.id}`}
            className="font-semibold text-brand-navy-dark hover:text-brand-blue"
          >
            {p.nickname ?? p.fullName}
          </Link>
          {p.status !== "Active" && (
            <span className="ml-2 rounded-sm bg-red-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-red-700">
              {p.status}
            </span>
          )}
        </>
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
            className={`inline-block rounded-sm px-2 py-1 text-xs font-semibold text-white ${
              positionColor[pos] ?? "bg-brand-navy"
            }`}
          >
            {pos}
          </span>
        ))}
      </div>
    ),
  }),
  columnHelper.accessor((row) => row.statsLifetime.matches, {
    id: "matches",
    header: "MP",
    cell: (info) => (
      <span className="text-brand-navy-dark/70">{info.getValue()}</span>
    ),
    size: 60,
  }),
  columnHelper.accessor((row) => row.statsLifetime.goals, {
    id: "goals",
    header: "G",
    cell: (info) => (
      <span className="font-semibold text-brand-navy-dark">{info.getValue()}</span>
    ),
    size: 60,
  }),
  columnHelper.accessor((row) => row.statsLifetime.assists, {
    id: "assists",
    header: "A",
    cell: (info) => (
      <span className="font-semibold text-brand-navy-dark">{info.getValue()}</span>
    ),
    size: 60,
  }),
];

export default function PlayerTable({ players }: { players: Player[] }) {
  const [sorting, setSorting] = useState<SortingState>([
    { id: "jerseyNumber", desc: false },
  ]);
  const [posFilters, setPosFilters] = useState<string[]>([]);
  const [search, setSearch] = useState("");

  function togglePosFilter(pos: string) {
    setPosFilters((prev) =>
      prev.includes(pos) ? prev.filter((p) => p !== pos) : [...prev, pos]
    );
  }

  // Filtering stays in plain JS — cheap even at a few thousand rows,
  // and keeps the "any selected position" OR logic simple.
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

  // Virtualizer: only rows near the visible scroll area are actually rendered.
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
    virtualRows.length > 0 ? totalHeight - virtualRows[virtualRows.length - 1].end : 0;

  return (
    <div className="mt-8">
      {/* Search */}
      <div className="relative">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or jersey number..."
          className="w-full max-w-sm rounded-sm border border-brand-navy/15 px-3 py-2 text-sm text-brand-navy-dark outline-none focus:border-brand-blue"
        />
        {search && (
          <button
            onClick={() => setSearch("")}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-brand-navy-dark/40 hover:text-brand-navy-dark"
          >
            Clear
          </button>
        )}
      </div>

      {/* Position filter bar (multi-select) */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          onClick={() => setPosFilters([])}
          className={`rounded-sm px-3 py-1.5 text-xs font-semibold uppercase tracking-wide transition ${
            posFilters.length === 0
              ? "bg-brand-navy text-white"
              : "bg-brand-navy/5 text-brand-navy-dark/60 hover:bg-brand-navy/10"
          }`}
        >
          All ({players.length})
        </button>
        {ALL_POSITIONS.map((pos) => {
          const count = players.filter((p) => p.positionsShort.includes(pos)).length;
          if (count === 0) return null;
          const active = posFilters.includes(pos);
          return (
            <button
              key={pos}
              onClick={() => togglePosFilter(pos)}
              className={`rounded-sm px-3 py-1.5 text-xs font-semibold uppercase tracking-wide transition ${
                active
                  ? `${positionColor[pos] ?? "bg-brand-navy"} text-white`
                  : "bg-brand-navy/5 text-brand-navy-dark/60 hover:bg-brand-navy/10"
              }`}
            >
              {pos} ({count})
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-xs text-brand-navy-dark/40">
        Showing {rows.length} of {players.length} players
        {posFilters.length > 0 && <> &middot; filtered by {posFilters.join(", ")}</>}
      </p>

      {/* Virtualized table */}
      <div className="mt-4 overflow-hidden rounded-sm border border-brand-navy/10">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr
                  key={headerGroup.id}
                  className="border-b border-brand-navy/10 bg-brand-navy text-white"
                >
                  {headerGroup.headers.map((header) => {
                    const align = ["matches", "goals", "assists"].includes(header.id)
                      ? "text-right"
                      : "text-left";
                    const sortDir = header.column.getIsSorted();
                    return (
                      <th
                        key={header.id}
                        onClick={header.column.getToggleSortingHandler()}
                        className={`cursor-pointer select-none px-4 py-3 font-heading text-xs font-semibold uppercase tracking-wider transition hover:text-brand-gold ${align}`}
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                        {sortDir && (
                          <span className="ml-1 text-brand-gold">
                            {sortDir === "asc" ? "▲" : "▼"}
                          </span>
                        )}
                      </th>
                    );
                  })}
                </tr>
              ))}
            </thead>
          </table>
        </div>

        {/* Scrollable virtualized body — fixed height viewport */}
        <div ref={scrollContainerRef} className="h-[600px] overflow-y-auto overflow-x-auto">
          {rows.length === 0 ? (
            <p className="px-4 py-12 text-center text-sm text-brand-navy-dark/40">
              No players found. Try a different search or clear the position filters.
            </p>
          ) : (
            <table className="w-full min-w-[640px] border-collapse text-sm">
              <tbody>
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
                      className={`border-b border-brand-navy/5 ${
                        virtualRow.index % 2 === 0 ? "bg-white" : "bg-brand-navy/[0.02]"
                      } hover:bg-brand-gold/10`}
                    >
                      {row.getVisibleCells().map((cell) => {
                        const align = ["matches", "goals", "assists"].includes(
                          cell.column.id
                        )
                          ? "text-right"
                          : "text-left";
                        return (
                          <td key={cell.id} className={`px-4 py-3 ${align}`}>
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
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
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
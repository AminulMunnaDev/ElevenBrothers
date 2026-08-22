"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type Player = {
  id: number;
  name: string;
  jerseyNumber: number;
  position: string;
  positionShort: string;
  age: number;
  height: number;
  preferredFoot: string;
  stats: {
    matches: number;
    goals: number;
    assists: number;
    yellowCards: number;
    redCards: number;
    cleanSheets?: number;
  };
};

type SortKey = "jerseyNumber" | "name" | "position" | "matches" | "goals" | "assists";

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

export default function PlayerTable({ players }: { players: Player[] }) {
  const [sortKey, setSortKey] = useState<SortKey>("jerseyNumber");
  const [asc, setAsc] = useState(true);

  const sorted = useMemo(() => {
    const copy = [...players];
    copy.sort((a, b) => {
      let av: string | number;
      let bv: string | number;
      if (sortKey === "matches" || sortKey === "goals" || sortKey === "assists") {
        av = a.stats[sortKey];
        bv = b.stats[sortKey];
      } else {
        av = a[sortKey];
        bv = b[sortKey];
      }
      if (typeof av === "string" && typeof bv === "string") {
        return asc ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return asc ? (av as number) - (bv as number) : (bv as number) - (av as number);
    });
    return copy;
  }, [players, sortKey, asc]);

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setAsc(!asc);
    } else {
      setSortKey(key);
      setAsc(key === "jerseyNumber" || key === "name" || key === "position");
    }
  }

  const columns: { key: SortKey; label: string; align?: "right" }[] = [
    { key: "jerseyNumber", label: "#" },
    { key: "name", label: "Player" },
    { key: "position", label: "Position" },
    { key: "matches", label: "MP", align: "right" },
    { key: "goals", label: "G", align: "right" },
    { key: "assists", label: "A", align: "right" },
  ];

  return (
    <div className="mt-8 overflow-x-auto rounded-sm border border-brand-navy/10">
      <table className="w-full min-w-[640px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-brand-navy/10 bg-brand-navy text-white">
            {columns.map((col) => (
              <th
                key={col.key}
                onClick={() => handleSort(col.key)}
                className={`cursor-pointer select-none px-4 py-3 font-heading text-xs font-semibold uppercase tracking-wider transition hover:text-brand-gold ${
                  col.align === "right" ? "text-right" : "text-left"
                }`}
              >
                {col.label}
                {sortKey === col.key && (
                  <span className="ml-1 text-brand-gold">{asc ? "▲" : "▼"}</span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((p, i) => (
            <tr
              key={p.id}
              className={`border-b border-brand-navy/5 ${
                i % 2 === 0 ? "bg-white" : "bg-brand-navy/[0.02]"
              } hover:bg-brand-gold/10`}
            >
              <td className="px-4 py-3 font-heading font-bold text-brand-navy-dark/60">
                {p.jerseyNumber}
              </td>
              <td className="px-4 py-3">
                <Link
                  href={`/players/${p.id}`}
                  className="font-semibold text-brand-navy-dark hover:text-brand-blue"
                >
                  {p.name}
                </Link>
              </td>
              <td className="px-4 py-3">
                <span
                  className={`inline-block rounded-sm px-2 py-1 text-xs font-semibold text-white ${
                    positionColor[p.positionShort] ?? "bg-brand-navy"
                  }`}
                >
                  {p.positionShort}
                </span>
              </td>
              <td className="px-4 py-3 text-right text-brand-navy-dark/70">
                {p.stats.matches}
              </td>
              <td className="px-4 py-3 text-right font-semibold text-brand-navy-dark">
                {p.stats.goals}
              </td>
              <td className="px-4 py-3 text-right font-semibold text-brand-navy-dark">
                {p.stats.assists}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
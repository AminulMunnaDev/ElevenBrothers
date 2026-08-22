"use client";

import { useState, useMemo } from "react";
import Link from "next/link";

interface PlayerStats {
  matches: number;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
  cleanSheets?: number;
}

interface Player {
  id: number;
  name: string;
  jerseyNumber: number;
  position: string;
  positionShort: string;
  age: number;
  height: number;
  preferredFoot: string;
  zone: string;
  team: string;
  photo: string | null;
  stats: PlayerStats;
}

interface PlayerTableProps {
  players: Player[];
}

type SortField =
  | "name"
  | "jerseyNumber"
  | "position"
  | "matches"
  | "goals"
  | "assists"
  | "goalsAssists"
  | "yellowCards"
  | "redCards";

export default function PlayerTable({ players }: PlayerTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<SortField>("jerseyNumber");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("desc"); // Default to desc for stats
    }
  };

  const filteredAndSortedPlayers = useMemo(() => {
    // Filter by name, position, or jersey number
    let result = players.filter((player) => {
      const search = searchTerm.toLowerCase();
      return (
        player.name.toLowerCase().includes(search) ||
        player.position.toLowerCase().includes(search) ||
        player.positionShort.toLowerCase().includes(search) ||
        player.jerseyNumber.toString().includes(search)
      );
    });

    // Sort based on the active field
    result.sort((a, b) => {
      let valA: string | number = 0;
      let valB: string | number = 0;

      switch (sortField) {
        case "name":
          valA = a.name.toLowerCase();
          valB = b.name.toLowerCase();
          break;
        case "jerseyNumber":
          valA = a.jerseyNumber;
          valB = b.jerseyNumber;
          break;
        case "position":
          valA = a.position.toLowerCase();
          valB = b.position.toLowerCase();
          break;
        case "matches":
          valA = a.stats.matches;
          valB = b.stats.matches;
          break;
        case "goals":
          valA = a.stats.goals;
          valB = b.stats.goals;
          break;
        case "assists":
          valA = a.stats.assists;
          valB = b.stats.assists;
          break;
        case "goalsAssists":
          valA = a.stats.goals + a.stats.assists;
          valB = b.stats.goals + b.stats.assists;
          break;
        case "yellowCards":
          valA = a.stats.yellowCards;
          valB = b.stats.yellowCards;
          break;
        case "redCards":
          valA = a.stats.redCards;
          valB = b.stats.redCards;
          break;
      }

      if (valA < valB) return sortDirection === "asc" ? -1 : 1;
      if (valA > valB) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });

    return result;
  }, [players, searchTerm, sortField, sortDirection]);

  const SortIndicator = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <span className="ml-1 opacity-20 text-xs">↕</span>;
    return sortDirection === "asc" ? (
      <span className="ml-1 text-brand-blue text-xs">▲</span>
    ) : (
      <span className="ml-1 text-brand-blue text-xs">▼</span>
    );
  };

  return (
    <div className="mt-8 space-y-4">
      {/* Search Input */}
      <div className="relative max-w-xs">
        <input
          type="text"
          placeholder="Search by name, position, or jersey..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full rounded-sm border border-brand-navy/15 bg-white px-3 py-2 text-sm text-brand-navy-dark placeholder-brand-navy-dark/45 outline-none transition focus:border-brand-blue"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-navy-dark/50 hover:text-brand-navy-dark text-lg font-bold"
            title="Clear search"
          >
            ×
          </button>
        )}
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto rounded-sm border border-brand-navy/10 bg-white shadow-sm">
        <table className="w-full border-collapse text-left text-sm text-brand-navy-dark">
          <thead>
            <tr className="border-b border-brand-navy/15 bg-brand-navy/[0.02] text-xs font-semibold uppercase tracking-wider text-brand-navy-dark/70">
              <th
                onClick={() => handleSort("jerseyNumber")}
                className="cursor-pointer px-4 py-3 text-center transition hover:bg-brand-navy/[0.05] select-none"
              >
                # <SortIndicator field="jerseyNumber" />
              </th>
              <th
                onClick={() => handleSort("name")}
                className="cursor-pointer px-4 py-3 transition hover:bg-brand-navy/[0.05] select-none"
              >
                Name <SortIndicator field="name" />
              </th>
              <th
                onClick={() => handleSort("position")}
                className="cursor-pointer px-4 py-3 transition hover:bg-brand-navy/[0.05] select-none"
              >
                Position <SortIndicator field="position" />
              </th>
              <th
                onClick={() => handleSort("matches")}
                className="cursor-pointer px-4 py-3 text-center transition hover:bg-brand-navy/[0.05] select-none"
              >
                Matches <SortIndicator field="matches" />
              </th>
              <th
                onClick={() => handleSort("goals")}
                className="cursor-pointer px-4 py-3 text-center transition hover:bg-brand-navy/[0.05] select-none"
              >
                Goals <SortIndicator field="goals" />
              </th>
              <th
                onClick={() => handleSort("assists")}
                className="cursor-pointer px-4 py-3 text-center transition hover:bg-brand-navy/[0.05] select-none"
              >
                Assists <SortIndicator field="assists" />
              </th>
              <th
                onClick={() => handleSort("goalsAssists")}
                className="cursor-pointer px-4 py-3 text-center transition hover:bg-brand-navy/[0.05] select-none"
              >
                G+A <SortIndicator field="goalsAssists" />
              </th>
              <th
                onClick={() => handleSort("yellowCards")}
                className="cursor-pointer px-4 py-3 text-center transition hover:bg-brand-navy/[0.05] select-none"
              >
                YC <SortIndicator field="yellowCards" />
              </th>
              <th
                onClick={() => handleSort("redCards")}
                className="cursor-pointer px-4 py-3 text-center transition hover:bg-brand-navy/[0.05] select-none"
              >
                RC <SortIndicator field="redCards" />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-navy/10">
            {filteredAndSortedPlayers.length > 0 ? (
              filteredAndSortedPlayers.map((player) => {
                const totalGoalInvolvements = player.stats.goals + player.stats.assists;
                return (
                  <tr
                    key={player.id}
                    className="group transition hover:bg-brand-navy/[0.02]"
                  >
                    <td className="px-4 py-3.5 text-center font-heading font-semibold text-brand-navy/60">
                      {player.jerseyNumber}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-brand-navy-dark">
                      <Link
                        href={`/players/${player.id}`}
                        className="transition hover:text-brand-blue hover:underline"
                      >
                        {player.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-block rounded-xs bg-brand-navy/5 px-2 py-0.5 text-xs font-semibold text-brand-navy">
                        {player.positionShort}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center font-medium">
                      {player.stats.matches}
                    </td>
                    <td className="px-4 py-3.5 text-center font-bold text-brand-blue">
                      {player.stats.goals}
                    </td>
                    <td className="px-4 py-3.5 text-center font-medium">
                      {player.stats.assists}
                    </td>
                    <td className="px-4 py-3.5 text-center font-semibold text-brand-navy-dark">
                      {totalGoalInvolvements}
                    </td>
                    <td className="px-4 py-3.5 text-center text-brand-gold-dark font-medium">
                      {player.stats.yellowCards}
                    </td>
                    <td className="px-4 py-3.5 text-center text-red-600 font-medium">
                      {player.stats.redCards}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-brand-navy-dark/40">
                  No players found matching your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
"use client";

import { useReducedMotion } from "motion/react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

type RivalZone = {
  zone: string;
  matchesPlayed: number;
  record: string;
};

type ZoneDatum = {
  zone: string;
  winRate: number;
  record: string;
  matchesPlayed: number;
};

function parseWinRate(record: string, matchesPlayed: number) {
  const match = record.match(/(\d+)W/);
  const wins = match ? Number(match[1]) : 0;
  return matchesPlayed > 0 ? Math.round((wins / matchesPlayed) * 100) : 0;
}

export default function SquadZoneRadar({
  rivalZones,
}: {
  rivalZones: RivalZone[];
}) {
  const prefersReducedMotion = useReducedMotion();

  const data: ZoneDatum[] = rivalZones.map((r) => ({
    zone: r.zone,
    winRate: parseWinRate(r.record, r.matchesPlayed),
    record: r.record,
    matchesPlayed: r.matchesPlayed,
  }));

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid stroke="rgba(248, 250, 255, 0.2)" />
          <PolarAngleAxis
            dataKey="zone"
            tick={{
              fill: "#F8FAFF",
              fontSize: 12,
              fontWeight: 600,
            }}
          />
          <PolarRadiusAxis
            angle={30}
            domain={[0, 100]}
            tick={false}
            axisLine={false}
          />
          <Radar
            name="Win Rate %"
            dataKey="winRate"
            stroke="#F5B82E"
            strokeWidth={2.5}
            fill="#F8FAFF"
            fillOpacity={0.28}
            isAnimationActive={!prefersReducedMotion}
            animationDuration={750}
            dot={{ r: 4, fill: "#F5B82E", stroke: "#002366", strokeWidth: 1.5 }}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload || payload.length === 0) return null;
              const item = payload[0].payload as ZoneDatum;
              return (
                <div className="rounded-xl border-2 border-brand-cobalt bg-brand-snow px-3.5 py-2.5 text-xs text-brand-ink shadow-xl">
                  <p className="font-heading text-sm font-bold uppercase tracking-wider text-brand-cobalt">
                    vs {item.zone}
                  </p>
                  <p className="mt-0.5 font-semibold text-brand-ink">
                    Win Rate: {item.winRate}% ({item.record})
                  </p>
                  <p className="mt-0.5 text-brand-ink-muted">
                    {item.matchesPlayed} matches played
                  </p>
                </div>
              );
            }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

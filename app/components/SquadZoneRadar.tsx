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
          <PolarGrid stroke="rgba(255, 255, 255, 0.14)" />
          <PolarAngleAxis
            dataKey="zone"
            tick={{
              fill: "rgba(244, 247, 255, 0.78)",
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
            stroke="#4d7fff"
            strokeWidth={2.5}
            fill="#f5a623"
            fillOpacity={0.32}
            isAnimationActive={!prefersReducedMotion}
            animationDuration={750}
            dot={{ r: 4, fill: "#ffc94d", stroke: "#071433", strokeWidth: 1.5 }}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload || payload.length === 0) return null;
              const item = payload[0].payload as ZoneDatum;
              return (
                <div className="rounded-xl border border-brand-blue-light/40 bg-brand-navy-dark/95 px-3.5 py-2.5 text-xs shadow-xl backdrop-blur-md">
                  <p className="font-heading text-sm font-bold uppercase tracking-wider text-brand-gold">
                    vs {item.zone}
                  </p>
                  <p className="mt-0.5 text-white">
                    Win Rate: {item.winRate}% ({item.record})
                  </p>
                  <p className="mt-0.5 text-white/55">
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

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

type PlayerRadarProps = {
  playerName: string;
  stats: {
    matches: number;
    goals: number;
    assists: number;
    yellowCards: number;
    redCards: number;
  };
  seasonsCount: number;
};

type RadarDatum = {
  metric: string;
  score: number;
  raw: string;
};

function clamp(v: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(v)));
}

export default function PlayerRadarChart({
  playerName,
  stats,
  seasonsCount,
}: PlayerRadarProps) {
  const prefersReducedMotion = useReducedMotion();

  const involvements = stats.goals + stats.assists;
  const perMatch = stats.matches > 0 ? involvements / stats.matches : 0;
  const disciplinePenalty = stats.yellowCards * 12 + stats.redCards * 35;

  const data: RadarDatum[] = [
    {
      metric: "Goals",
      score: clamp((stats.goals / 15) * 100),
      raw: `${stats.goals} goals`,
    },
    {
      metric: "Assists",
      score: clamp((stats.assists / 12) * 100),
      raw: `${stats.assists} assists`,
    },
    {
      metric: "Matches",
      score: clamp((stats.matches / 20) * 100),
      raw: `${stats.matches} appearances`,
    },
    {
      metric: "G+A / Match",
      score: clamp((perMatch / 1.5) * 100),
      raw: `${perMatch.toFixed(2)} per match`,
    },
    {
      metric: "Discipline",
      score: clamp(100 - disciplinePenalty, 15, 100),
      raw: `${stats.yellowCards} YC · ${stats.redCards} RC`,
    },
    {
      metric: "Impact",
      score: clamp(((involvements + seasonsCount * 2) / 22) * 100),
      raw: `${involvements} total G+A`,
    },
  ];

  return (
    <div className="h-[310px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="72%" data={data}>
          <PolarGrid stroke="rgba(248, 250, 255, 0.2)" />
          <PolarAngleAxis
            dataKey="metric"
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
            name={playerName}
            dataKey="score"
            stroke="#F5B82E"
            strokeWidth={2.5}
            fill="#F5B82E"
            fillOpacity={0.28}
            isAnimationActive={!prefersReducedMotion}
            animationDuration={750}
            dot={{ r: 4, fill: "#F5B82E", stroke: "#002366", strokeWidth: 1.5 }}
            activeDot={{ r: 6, fill: "#F8FAFF", stroke: "#F5B82E", strokeWidth: 2 }}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload || payload.length === 0) return null;
              const item = payload[0].payload as RadarDatum;
              return (
                <div className="rounded-xl border-2 border-brand-cobalt bg-brand-snow px-3.5 py-2.5 text-xs text-brand-ink shadow-xl">
                  <p className="font-heading text-sm font-bold uppercase tracking-wider text-brand-cobalt">
                    {item.metric}
                  </p>
                  <p className="mt-0.5 font-semibold text-brand-ink">{item.raw}</p>
                  <p className="mt-0.5 text-brand-ink-muted">
                    Index: {item.score} / 100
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

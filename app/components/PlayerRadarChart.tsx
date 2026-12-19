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
          <PolarGrid stroke="rgba(255, 255, 255, 0.14)" />
          <PolarAngleAxis
            dataKey="metric"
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
            name={playerName}
            dataKey="score"
            stroke="#f5a623"
            strokeWidth={2.5}
            fill="#1e4fd8"
            fillOpacity={0.42}
            isAnimationActive={!prefersReducedMotion}
            animationDuration={750}
            dot={{ r: 4, fill: "#ffc94d", stroke: "#071433", strokeWidth: 1.5 }}
            activeDot={{ r: 6, fill: "#f5a623", stroke: "#ffffff", strokeWidth: 2 }}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload || payload.length === 0) return null;
              const item = payload[0].payload as RadarDatum;
              return (
                <div className="rounded-xl border border-brand-gold/40 bg-brand-navy-dark/95 px-3.5 py-2.5 text-xs shadow-xl backdrop-blur-md">
                  <p className="font-heading text-sm font-bold uppercase tracking-wider text-brand-gold">
                    {item.metric}
                  </p>
                  <p className="mt-0.5 text-white">{item.raw}</p>
                  <p className="mt-0.5 text-white/55">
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

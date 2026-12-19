"use client";

import { useRef } from "react";
import Link from "next/link";
import { Phone } from "lucide-react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import PlayerAvatar from "./PlayerAvatar";

export type TiltPlayer = {
  id: number;
  fullName: string;
  nickname: string | null;
  jerseyNumber: number;
  positionShort: string;
  positionsShort: string[];
  status: string;
  photo?: string | null;
  contact?: {
    phone: string | null;
  };
  statsLifetime: {
    matches: number;
    goals: number;
    assists: number;
  };
};

const positionColor: Record<string, string> = {
  GK: "bg-brand-gold-dark",
  CB: "bg-brand-blue",
  LB: "bg-brand-blue",
  RB: "bg-brand-blue",
  DM: "bg-brand-blue-light",
  CM: "bg-brand-blue-light",
  AM: "bg-brand-navy border border-brand-blue-light/50",
  LW: "bg-brand-navy border border-brand-blue-light/50",
  RW: "bg-brand-navy border border-brand-blue-light/50",
  CF: "bg-brand-gold text-brand-navy-dark",
};

export default function TiltPlayerCard({ player }: { player: TiltPlayer }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(y, [0, 1], [10, -10]), {
    stiffness: 260,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(x, [0, 1], [-10, 10]), {
    stiffness: 260,
    damping: 22,
  });

  const sheenX = useTransform(x, [0, 1], [0, 100]);
  const sheenY = useTransform(y, [0, 1], [0, 100]);
  const sheenBg = useMotionTemplate`radial-gradient(260px circle at ${sheenX}% ${sheenY}%, rgba(245, 166, 35, 0.22), transparent 65%)`;

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width);
    y.set((e.clientY - rect.top) / rect.height);
  }

  function handleMouseLeave() {
    x.set(0.5);
    y.set(0.5);
  }

  return (
    <Link
      href={`/players/${player.id}`}
      className="block [perspective:1000px] focus-visible:outline-none"
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          prefersReducedMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }
        }
        whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
        transition={{ type: "spring", stiffness: 320, damping: 24 }}
        className="group relative overflow-hidden rounded-2xl border border-white/12 glass-panel p-5 shadow-[0_18px_45px_rgba(3,9,26,0.55)] transition-colors hover:border-brand-gold/50"
      >
        {/* Dynamic specular glare */}
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: sheenBg }}
          />
        )}

        {/* Watermark jersey number */}
        <span
          aria-hidden
          className="pointer-events-none absolute -right-3 -top-5 select-none font-heading text-8xl font-bold leading-none text-white/[0.045] transition-colors group-hover:text-brand-gold/[0.09]"
        >
          {player.jerseyNumber}
        </span>

        <div className="relative z-10 flex flex-col justify-between gap-5">
          {/* Header row */}
          <div className="flex items-start justify-between gap-3">
            <PlayerAvatar
              photo={player.photo}
              fullName={player.fullName}
              jerseyNumber={player.jerseyNumber}
              size="md"
            />
            <div className="flex flex-wrap justify-end gap-1">
              {player.positionsShort.map((pos) => (
                <span
                  key={pos}
                  className={`rounded-md px-2 py-0.5 font-heading text-[11px] font-bold uppercase tracking-wider text-white ${
                    positionColor[pos] ?? "bg-brand-navy"
                  }`}
                >
                  {pos}
                </span>
              ))}
            </div>
          </div>

          {/* Name, contact & status */}
          <div>
            <p className="font-heading text-xl font-bold tracking-wide text-white transition-colors group-hover:text-brand-gold-light">
              {player.nickname ?? player.fullName}
            </p>
            {player.nickname && (
              <p className="text-xs text-white/45">{player.fullName}</p>
            )}
            {player.contact?.phone && (
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-brand-blue-light">
                <Phone className="h-3 w-3" />
                {player.contact.phone}
              </p>
            )}
            {player.status !== "Active" && (
              <span className="mt-1.5 block w-fit rounded-full border border-red-400/35 bg-red-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-red-300">
                {player.status}
              </span>
            )}
          </div>

          {/* Stat bar */}
          <div className="grid grid-cols-3 divide-x divide-white/10 rounded-xl border border-white/10 bg-brand-navy-dark/70 py-2.5 text-center">
            <div>
              <p className="font-heading text-lg font-bold text-white">
                {player.statsLifetime.matches}
              </p>
              <p className="text-[10px] uppercase tracking-wider text-white/45">
                MP
              </p>
            </div>
            <div>
              <p className="font-heading text-lg font-bold text-brand-gold">
                {player.statsLifetime.goals}
              </p>
              <p className="text-[10px] uppercase tracking-wider text-white/45">
                Goals
              </p>
            </div>
            <div>
              <p className="font-heading text-lg font-bold text-brand-blue-light">
                {player.statsLifetime.assists}
              </p>
              <p className="text-[10px] uppercase tracking-wider text-white/45">
                Assists
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

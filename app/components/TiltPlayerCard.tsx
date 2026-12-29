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
  leadershipRole?: "captain" | "vice_captain" | null;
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
  const sheenBg = useMotionTemplate`radial-gradient(260px circle at ${sheenX}% ${sheenY}%, rgba(245, 184, 46, 0.24), transparent 65%)`;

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
        className="group relative overflow-hidden rounded-2xl border-2 border-brand-snow-border bg-brand-snow p-5 text-brand-ink shadow-[0_18px_45px_rgba(0,22,74,0.34)] transition-colors hover:border-brand-lime"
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
          className="pointer-events-none absolute -right-3 -top-5 select-none font-heading text-8xl font-bold leading-none text-brand-cobalt/[0.06] transition-colors group-hover:text-brand-cobalt/[0.11]"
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
                  className={`rounded-md px-2 py-0.5 font-heading text-[11px] font-bold uppercase tracking-wider ${
                    positionColor[pos] ?? "bg-brand-cobalt text-brand-snow"
                  }`}
                >
                  {pos}
                </span>
              ))}
            </div>
          </div>

          {/* Name, contact & status */}
          <div>
            <div className="flex items-center gap-2">
              <p className="font-heading text-xl font-bold tracking-wide text-brand-ink transition-colors group-hover:text-brand-cobalt">
                {player.nickname ?? player.fullName}
              </p>
              {player.leadershipRole === "captain" && (
                <span className="rounded bg-brand-lime px-1.5 py-0.5 font-heading text-[10px] font-bold uppercase tracking-wider text-brand-ink">
                  C
                </span>
              )}
              {player.leadershipRole === "vice_captain" && (
                <span className="rounded bg-brand-cobalt-deep px-1.5 py-0.5 font-heading text-[10px] font-bold uppercase tracking-wider text-brand-lime">
                  VC
                </span>
              )}
            </div>
            {player.nickname && (
              <p className="text-xs text-brand-ink-muted">{player.fullName}</p>
            )}
            {player.contact?.phone && (
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-brand-cobalt">
                <Phone className="h-3 w-3" />
                {player.contact.phone}
              </p>
            )}
            {player.status !== "Active" && (
              <span className="mt-1.5 block w-fit rounded-full border border-rose-500/35 bg-rose-500/12 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-rose-600">
                {player.status}
              </span>
            )}
          </div>

          {/* Stat bar in Deep Cobalt with Solar Gold goals highlight */}
          <div className="grid grid-cols-3 divide-x divide-brand-snow/15 rounded-xl bg-brand-cobalt-deep py-2.5 text-center text-brand-snow">
            <div>
              <p className="font-heading text-lg font-bold text-brand-snow">
                {player.statsLifetime.matches}
              </p>
              <p className="text-[10px] uppercase tracking-wider text-brand-snow/60">
                MP
              </p>
            </div>
            <div>
              <p className="font-heading text-lg font-bold text-brand-lime">
                {player.statsLifetime.goals}
              </p>
              <p className="text-[10px] uppercase tracking-wider text-brand-snow/60">
                Goals
              </p>
            </div>
            <div>
              <p className="font-heading text-lg font-bold text-brand-snow">
                {player.statsLifetime.assists}
              </p>
              <p className="text-[10px] uppercase tracking-wider text-brand-snow/60">
                Assists
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

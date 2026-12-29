"use client";

import { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";

type PlayerHeroCard3DProps = {
  fullName: string;
  nickname: string | null;
  jerseyNumber: number;
  positionShort: string;
  positionsShort: string[];
  photo: string | null;
  status: string;
  zone: string;
  stats: {
    matches: number;
    goals: number;
    assists: number;
  };
};

export default function PlayerHeroCard3D({
  fullName,
  nickname,
  jerseyNumber,
  positionShort,
  positionsShort,
  photo,
  status,
  zone,
  stats,
}: PlayerHeroCard3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(y, [0, 1], [12, -12]), {
    stiffness: 220,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(x, [0, 1], [-14, 14]), {
    stiffness: 220,
    damping: 22,
  });

  const glareX = useTransform(x, [0, 1], [0, 100]);
  const glareY = useTransform(y, [0, 1], [0, 100]);
  const glareBg = useMotionTemplate`radial-gradient(320px circle at ${glareX}% ${glareY}%, rgba(245, 184, 46, 0.32), rgba(248, 250, 255, 0.16) 40%, transparent 72%)`;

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
    <div className="mx-auto w-full max-w-[320px] [perspective:1200px]">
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
        className="group relative aspect-[3/4] w-full overflow-hidden rounded-3xl border-2 border-brand-lime bg-gradient-to-b from-brand-cobalt via-brand-cobalt-mid to-brand-cobalt-deep shadow-[0_28px_70px_rgba(0,18,62,0.75),0_0_40px_rgba(245,184,46,0.22)]"
      >
        {/* Subtle pitch-ring SVG pattern behind portrait */}
        <svg
          aria-hidden="true"
          viewBox="0 0 320 426"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
          fill="none"
        >
          <circle cx="160" cy="170" r="120" stroke="#F8FAFF" strokeWidth="1" />
          <circle
            cx="160"
            cy="170"
            r="92"
            stroke="#F5B82E"
            strokeWidth="1.2"
            strokeDasharray="5 6"
          />
          <line x1="0" y1="170" x2="320" y2="170" stroke="#F8FAFF" strokeOpacity="0.4" />
        </svg>

        {/* Full Player Portrait or Jersey Crest Showcase */}
        {photo ? (
          <Image
            src={photo}
            alt={fullName}
            fill
            unoptimized
            priority
            sizes="(max-width: 640px) 320px, 340px"
            className="object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center pb-20">
            <span className="select-none font-heading text-[8.5rem] font-bold leading-none text-brand-lime drop-shadow-[0_12px_30px_rgba(245,184,46,0.32)]">
              {jerseyNumber}
            </span>
            <span className="mt-2 rounded-full border border-brand-snow/25 bg-brand-cobalt-deep/75 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-snow/75">
              Portrait Pending
            </span>
          </div>
        )}

        {/* Bottom cinematic gradient overlay */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-cobalt-deep via-brand-cobalt-deep/45 to-transparent"
        />

        {/* Dynamic holographic glare */}
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: glareBg }}
          />
        )}

        {/* Top Floating 3D Layer: Jersey # + Primary Pos + Club Crest */}
        <div
          style={prefersReducedMotion ? undefined : { transform: "translateZ(36px)" }}
          className="absolute inset-x-4 top-4 flex items-start justify-between"
        >
          <div className="flex flex-col items-center rounded-2xl border border-brand-lime/70 bg-brand-cobalt-deep/90 px-3 py-2 shadow-lg backdrop-blur-md">
            <span className="font-heading text-3xl font-bold leading-none text-brand-lime">
              {jerseyNumber}
            </span>
            <span className="mt-1 font-heading text-xs font-bold uppercase tracking-widest text-brand-snow">
              {positionShort}
            </span>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-brand-snow-border bg-brand-snow p-1.5 shadow-lg">
              <Image
                src="/logo.png"
                alt="11 Brothers FC crest"
                width={30}
                height={30}
              />
            </div>
            {status !== "Active" && (
              <span className="rounded-full border border-rose-400/50 bg-rose-500/25 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-100 backdrop-blur-md">
                {status}
              </span>
            )}
          </div>
        </div>

        {/* Bottom Floating 3D Layer: Name + Positions + Snow White Stat Strip */}
        <div
          style={prefersReducedMotion ? undefined : { transform: "translateZ(42px)" }}
          className="absolute inset-x-4 bottom-4"
        >
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-brand-lime">
            11 Brothers FC &middot; {zone}
          </p>
          <h2 className="mt-0.5 truncate font-heading text-2xl font-bold uppercase tracking-wide text-brand-snow drop-shadow">
            {nickname ?? fullName}
          </h2>
          {nickname && (
            <p className="truncate text-xs text-brand-snow/75">{fullName}</p>
          )}

          <div className="mt-2.5 flex flex-wrap gap-1">
            {positionsShort.map((p) => (
              <span
                key={p}
                className="rounded-md border border-brand-snow/25 bg-brand-cobalt/90 px-2 py-0.5 font-heading text-[10px] font-bold uppercase tracking-wider text-brand-snow"
              >
                {p}
              </span>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-3 divide-x divide-brand-snow-border rounded-xl bg-brand-snow py-2 text-center text-brand-ink shadow-md">
            <div>
              <p className="font-heading text-base font-bold text-brand-ink">
                {stats.matches}
              </p>
              <p className="text-[9px] uppercase tracking-wider text-brand-ink-muted">
                MP
              </p>
            </div>
            <div>
              <p className="font-heading text-base font-bold text-brand-cobalt">
                {stats.goals}
              </p>
              <p className="text-[9px] uppercase tracking-wider text-brand-ink-muted">
                Goals
              </p>
            </div>
            <div>
              <p className="font-heading text-base font-bold text-brand-cobalt-bright">
                {stats.assists}
              </p>
              <p className="text-[9px] uppercase tracking-wider text-brand-ink-muted">
                Assists
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {!prefersReducedMotion && (
        <p className="mt-2.5 text-center text-[11px] uppercase tracking-[0.18em] text-brand-snow/65">
          Hover card for 3D tilt view
        </p>
      )}
    </div>
  );
}

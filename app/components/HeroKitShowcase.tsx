"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Maximize2, Shirt, X } from "lucide-react";

type HeroKit = {
  id: "home" | "away";
  label: string;
  name: string;
  src: string;
  pillClass: string;
};

const KITS: HeroKit[] = [
  {
    id: "home",
    label: "Home Kit",
    name: "Cobalt & Snow",
    src: "/jersey/mohammadpur/bluejersey.png",
    pillClass: "bg-brand-cobalt text-brand-snow",
  },
  {
    id: "away",
    label: "Away Kit",
    name: "Solar Gold & Black",
    src: "/jersey/mohammadpur/yellojersey.png",
    pillClass: "bg-brand-lime text-brand-ink",
  },
];

export default function HeroKitShowcase({
  winPct,
  playerCount,
  matchesPlayed,
}: {
  winPct: number;
  playerCount: number;
  matchesPlayed: number;
}) {
  const [zoomed, setZoomed] = useState<HeroKit | null>(null);

  return (
    <>
      <div className="relative mx-auto w-full max-w-[560px]">
        {/* Subtle Cobalt + Solar Gold halo behind card */}
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-4 rounded-[32px] bg-gradient-to-tr from-brand-cobalt-bright/35 via-transparent to-brand-lime/25 blur-2xl"
        />

        <div className="relative overflow-hidden rounded-3xl border-2 border-brand-lime/80 bg-white text-brand-ink shadow-[0_28px_70px_rgba(0,18,62,0.55)]">
          {/* Top bar */}
          <div className="flex items-center justify-between gap-2 border-b border-brand-snow-border bg-brand-cobalt-deep px-4 py-3 text-brand-snow">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-lime text-brand-ink">
                <Shirt className="h-4 w-4" />
              </span>
              <div>
                <p className="font-heading text-xs font-bold uppercase tracking-wider text-brand-snow">
                  Official 2026 Matchday Kits
                </p>
                <p className="text-[10px] font-medium text-brand-lime">
                  Mohammadpur Zone &middot; Home &amp; Away
                </p>
              </div>
            </div>

            <span className="rounded-full border border-brand-snow/20 bg-brand-cobalt/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-snow">
              2 Kits
            </span>
          </div>

          {/* Dual Jerseys Side-by-Side on Seamless White Stage */}
          <div className="grid grid-cols-2 divide-x divide-brand-snow-border bg-white">
            {KITS.map((kit) => (
              <motion.button
                key={kit.id}
                type="button"
                whileHover={{ y: -2 }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
                onClick={() => setZoomed(kit)}
                aria-label={`Inspect ${kit.label} (${kit.name})`}
                className="group relative flex flex-col items-center bg-white p-3 text-left transition hover:bg-brand-snow/60 focus-visible:outline-none cursor-zoom-in sm:p-4"
              >
                <div className="flex w-full items-center justify-between gap-1">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-heading text-[10px] font-bold uppercase tracking-wider ${kit.pillClass}`}
                  >
                    {kit.label}
                  </span>
                  <Maximize2 className="h-3.5 w-3.5 text-brand-ink-muted/60 transition group-hover:text-brand-cobalt" />
                </div>

                <div className="relative mt-2 h-[220px] w-full sm:h-[270px]">
                  <Image
                    src={kit.src}
                    alt={`${kit.label} — ${kit.name}`}
                    fill
                    priority
                    sizes="(max-width: 768px) 46vw, 260px"
                    className="object-contain transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                </div>

                <p className="mt-2 font-heading text-xs font-bold uppercase tracking-wide text-brand-ink">
                  {kit.name}
                </p>
              </motion.button>
            ))}
          </div>

          {/* Bottom Club Telemetry Strip */}
          <div className="grid grid-cols-3 divide-x divide-brand-snow/15 bg-brand-cobalt-deep py-3.5 text-center text-brand-snow">
            <div>
              <p className="font-heading text-2xl font-bold leading-none text-brand-lime">
                {winPct}%
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-brand-snow/65">
                Win Rate
              </p>
            </div>
            <div>
              <p className="font-heading text-2xl font-bold leading-none text-brand-snow">
                {playerCount}
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-brand-snow/65">
                Squad Size
              </p>
            </div>
            <div>
              <p className="font-heading text-2xl font-bold leading-none text-brand-snow">
                {matchesPlayed}
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-brand-snow/65">
                Matches
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Zoom Lightbox */}
      <AnimatePresence>
        {zoomed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setZoomed(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-cobalt-deep/90 p-4 backdrop-blur-xl"
          >
            <button
              type="button"
              onClick={() => setZoomed(null)}
              aria-label="Close kit preview"
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-brand-snow/25 bg-brand-cobalt/90 text-brand-snow transition hover:border-brand-lime hover:text-brand-lime"
            >
              <X className="h-5 w-5" />
            </button>

            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl overflow-hidden rounded-2xl border-2 border-brand-lime bg-white text-brand-ink shadow-2xl"
            >
              <div className="relative h-[70vh] max-h-[620px] w-full bg-white p-4">
                <Image
                  src={zoomed.src}
                  alt={`${zoomed.label} — ${zoomed.name}`}
                  fill
                  sizes="90vw"
                  className="object-contain p-4"
                />
              </div>
              <div className="flex items-center justify-between border-t border-brand-snow-border bg-brand-cobalt-deep px-5 py-3.5 text-brand-snow">
                <div>
                  <p className="font-heading text-base font-bold uppercase tracking-wide text-brand-lime">
                    {zoomed.label} &middot; {zoomed.name}
                  </p>
                  <p className="text-xs text-brand-snow/75">
                    11 Brothers FC &middot; Mohammadpur Zone
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 font-heading text-xs font-bold uppercase tracking-wider ${zoomed.pillClass}`}
                >
                  {zoomed.label}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

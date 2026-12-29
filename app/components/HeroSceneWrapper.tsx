"use client";

import dynamic from "next/dynamic";

const HeroScene = dynamic(() => import("./HeroScene"), {
  ssr: false,
  loading: () => (
    <div className="relative flex h-[380px] w-full items-center justify-center sm:h-[440px] lg:h-[500px]">
      <div className="flex flex-col items-center gap-3">
        <div className="h-20 w-20 animate-spin rounded-full border-4 border-brand-snow/20 border-t-brand-lime" />
        <p className="font-heading text-xs font-semibold uppercase tracking-[0.2em] text-brand-snow/75">
          Loading 3D Kit...
        </p>
      </div>
    </div>
  ),
});

export default function HeroSceneWrapper({
  winPct,
  playerCount,
}: {
  winPct?: number;
  playerCount?: number;
}) {
  return <HeroScene winPct={winPct} playerCount={playerCount} />;
}

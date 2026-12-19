"use client";

import dynamic from "next/dynamic";

const HeroScene = dynamic(() => import("./HeroScene"), {
  ssr: false,
  loading: () => (
    <div className="relative flex h-[340px] w-full items-center justify-center sm:h-[420px] lg:h-[480px]">
      <div className="h-44 w-44 rounded-full border border-brand-gold/30 bg-brand-blue/15 blur-xl" />
    </div>
  ),
});

export default function HeroSceneWrapper() {
  return <HeroScene />;
}

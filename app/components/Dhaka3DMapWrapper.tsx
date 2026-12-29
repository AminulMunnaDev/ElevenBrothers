"use client";

import dynamic from "next/dynamic";

const Dhaka3DMap = dynamic(() => import("./Dhaka3DMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-[#080A0F] text-white">
      <div className="h-14 w-14 animate-spin rounded-full border-4 border-white/15 border-t-[#F5B82E]" />
      <p className="mt-4 font-heading text-sm font-bold uppercase tracking-[0.24em] text-white/80">
        Loading 3D Dhaka Map...
      </p>
    </div>
  ),
});

export default function Dhaka3DMapWrapper(props: {
  mpPlayersCount: number;
  mpVenuesCount: number;
}) {
  return <Dhaka3DMap {...props} />;
}

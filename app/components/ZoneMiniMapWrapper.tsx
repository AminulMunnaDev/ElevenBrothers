"use client";

import dynamic from "next/dynamic";

const ZoneMiniMap = dynamic(() => import("./ZoneMiniMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-44 w-full items-center justify-center rounded-xl border border-white/15 bg-black/15 text-xs font-semibold opacity-70 sm:h-48">
      Loading zone map...
    </div>
  ),
});

export default function ZoneMiniMapWrapper(props: {
  lat: number;
  lng: number;
  zoom?: number;
  label: string;
  pinBg: string;
  pinText: string;
  pinBorder: string;
  pinRing: string;
  badgeBg?: string;
  badgeText?: string;
}) {
  return <ZoneMiniMap {...props} />;
}

"use client";

import dynamic from "next/dynamic";
import type { MapVenue } from "./VenuesMap";

const VenuesMap = dynamic(() => import("./VenuesMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[360px] w-full items-center justify-center rounded-2xl border border-brand-snow/20 bg-brand-cobalt-deep/70 text-sm text-brand-snow/70">
      Loading interactive map...
    </div>
  ),
});

export type VenuesMapWrapperProps = {
  venues?: MapVenue[];
  selectedVenueId?: number | null;
  onSelectVenue?: (id: number) => void;
  userLocation?: { lat: number; lng: number } | null;
  pickerMode?: boolean;
  pickedCoords?: { lat: number; lng: number } | null;
  onPickLocation?: (lat: number, lng: number) => void;
  defaultStyle?: "dark" | "street";
  heightClass?: string;
};

export default function VenuesMapWrapper(props: VenuesMapWrapperProps) {
  return <VenuesMap {...props} />;
}

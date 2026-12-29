"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Maximize2, Shirt, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type KitItem = {
  id: "home" | "away";
  label: string;
  title: string;
  subtitle: string;
  colors: string;
  src: string;
  badgeVariant: "cobalt" | "default";
};

const KITS: KitItem[] = [
  {
    id: "home",
    label: "Home Kit",
    title: "Cobalt & Snow Home Kit",
    subtitle: "Mohammadpur Zone · Primary Matchday Strip",
    colors: "Cobalt Blue Jersey · Snow White Shorts",
    src: "/jersey/mohammadpur/bluejersey.png",
    badgeVariant: "cobalt",
  },
  {
    id: "away",
    label: "Away Kit",
    title: "Solar Gold & Black Away Kit",
    subtitle: "Mohammadpur Zone · Alternate Matchday Strip",
    colors: "Gold Camo Jersey · Black & Gold Shorts",
    src: "/jersey/mohammadpur/yellojersey.png",
    badgeVariant: "default",
  },
];

export default function JerseyShowcase({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [zoomedKit, setZoomedKit] = useState<KitItem | null>(null);

  return (
    <>
      <div
        className={`grid grid-cols-1 gap-6 md:grid-cols-2 ${
          compact ? "mt-6" : "mt-8"
        }`}
      >
        {KITS.map((kit) => (
          <motion.div
            key={kit.id}
            whileHover={{ y: -4 }}
            transition={{ type: "spring", stiffness: 300, damping: 24 }}
            className="group overflow-hidden rounded-2xl border-2 border-brand-snow-border bg-white text-brand-ink shadow-[0_18px_45px_rgba(0,22,74,0.34)] transition-colors hover:border-brand-lime"
          >
            {/* Top Header Strip */}
            <div className="flex items-center justify-between border-b border-brand-snow-border bg-brand-snow px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-cobalt-deep text-brand-lime">
                  <Shirt className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-heading text-base font-bold uppercase tracking-wide text-brand-ink">
                    {kit.title}
                  </p>
                  <p className="text-[11px] text-brand-ink-muted">
                    {kit.subtitle}
                  </p>
                </div>
              </div>
              <Badge variant={kit.badgeVariant}>{kit.label}</Badge>
            </div>

            {/* Kit Image Stage (pure white background blends seamlessly with PNGs) */}
            <button
              type="button"
              onClick={() => setZoomedKit(kit)}
              aria-label={`Inspect ${kit.title} full size`}
              className="relative block w-full cursor-zoom-in overflow-hidden bg-white px-4 py-5 focus-visible:outline-none"
            >
              <div
                className={`relative mx-auto w-full ${
                  compact ? "h-[340px] sm:h-[380px]" : "h-[380px] sm:h-[440px]"
                }`}
              >
                <Image
                  src={kit.src}
                  alt={kit.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>

              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-brand-cobalt-deep/90 px-3 py-1 text-[11px] font-semibold text-brand-snow opacity-90 shadow transition group-hover:bg-brand-lime group-hover:text-brand-ink">
                <Maximize2 className="h-3 w-3" />
                Zoom Kit
              </span>
            </button>

            {/* Bottom Spec Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-brand-snow-border bg-brand-cobalt-deep px-5 py-3 text-xs text-brand-snow">
              <span className="font-semibold text-brand-lime">{kit.colors}</span>
              <span className="font-heading uppercase tracking-wider text-brand-snow/75">
                Front &amp; Back &middot; Shorts Included
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Fullscreen Kit Lightbox */}
      <AnimatePresence>
        {zoomedKit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setZoomedKit(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-cobalt-deep/90 p-4 backdrop-blur-xl"
          >
            <button
              type="button"
              onClick={() => setZoomedKit(null)}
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
              <div className="relative h-[70vh] max-h-[640px] w-full bg-white p-4">
                <Image
                  src={zoomedKit.src}
                  alt={zoomedKit.title}
                  fill
                  sizes="90vw"
                  className="object-contain p-4"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-brand-snow-border bg-brand-cobalt-deep px-5 py-4 text-brand-snow">
                <div>
                  <p className="font-heading text-lg font-bold uppercase tracking-wide text-brand-lime">
                    {zoomedKit.title}
                  </p>
                  <p className="text-xs text-brand-snow/75">
                    {zoomedKit.subtitle} &middot; {zoomedKit.colors}
                  </p>
                </div>
                <Badge variant="default">{zoomedKit.label}</Badge>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

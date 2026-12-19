"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

type Photo = {
  id: number;
  imageSeed: string;
  caption: string;
  matchDate: string;
  opponent: string | null;
  venue: string;
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function GalleryGrid({ photos }: { photos: Photo[] }) {
  const [activeId, setActiveId] = useState<number | null>(null);
  const activePhoto = photos.find((p) => p.id === activeId) ?? null;
  const activeIndex = photos.findIndex((p) => p.id === activeId);

  function showAt(index: number) {
    const wrapped = (index + photos.length) % photos.length;
    setActiveId(photos[wrapped].id);
  }

  return (
    <>
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {photos.map((photo) => (
          <motion.button
            type="button"
            key={photo.id}
            whileHover={{ y: -4 }}
            transition={{ type: "spring", stiffness: 320, damping: 24 }}
            onClick={() => setActiveId(photo.id)}
            className="group relative aspect-square overflow-hidden rounded-2xl border border-white/12 bg-brand-navy/40 shadow-[0_12px_30px_rgba(3,9,26,0.45)] transition-colors hover:border-brand-gold/55"
          >
            <Image
              src={`https://picsum.photos/seed/${photo.imageSeed}/500/500`}
              alt={photo.caption}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
              className="object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 flex items-end bg-gradient-to-t from-brand-navy-dark/90 via-brand-navy-dark/25 to-transparent opacity-0 transition duration-300 group-hover:opacity-100">
              <div className="p-3.5 text-left">
                <p className="text-xs font-semibold text-white">
                  {photo.caption}
                </p>
                <p className="mt-0.5 text-[11px] text-brand-gold-light/85">
                  {formatDate(photo.matchDate)}
                </p>
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Motion Spring Lightbox */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-navy-dark/90 p-4 backdrop-blur-xl"
            onClick={() => setActiveId(null)}
          >
            <button
              type="button"
              onClick={() => setActiveId(null)}
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-brand-navy/80 text-white/80 transition hover:border-brand-gold/60 hover:text-brand-gold"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                showAt(activeIndex - 1);
              }}
              className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-brand-navy/80 text-white transition hover:border-brand-gold/60 hover:text-brand-gold sm:left-6"
              aria-label="Previous photo"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                showAt(activeIndex + 1);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-brand-navy/80 text-white transition hover:border-brand-gold/60 hover:text-brand-gold sm:right-6"
              aria-label="Next photo"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <motion.div
              key={activePhoto.id}
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              className="max-h-full w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-brand-navy-dark shadow-[0_25px_70px_rgba(0,0,0,0.65)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative aspect-square w-full sm:aspect-[4/3]">
                <Image
                  src={`https://picsum.photos/seed/${activePhoto.imageSeed}/900/900`}
                  alt={activePhoto.caption}
                  fill
                  sizes="90vw"
                  className="object-cover"
                />
              </div>
              <div className="border-t border-white/10 p-5">
                <p className="font-heading text-lg font-semibold text-white">
                  {activePhoto.caption}
                </p>
                <p className="mt-1 text-sm text-white/55">
                  {formatDate(activePhoto.matchDate)}
                  {activePhoto.opponent && (
                    <> &middot; vs {activePhoto.opponent}</>
                  )}{" "}
                  &middot;{" "}
                  <span className="text-brand-gold-light">
                    {activePhoto.venue}
                  </span>
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

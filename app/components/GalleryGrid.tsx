"use client";

import { useState } from "react";
import Image from "next/image";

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
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {photos.map((photo) => (
          <button
            key={photo.id}
            onClick={() => setActiveId(photo.id)}
            className="group relative aspect-square overflow-hidden rounded-sm bg-brand-navy/5"
          >
            <Image
              src={`https://picsum.photos/seed/${photo.imageSeed}/500/500`}
              alt={photo.caption}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
              className="object-cover transition duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 flex items-end bg-gradient-to-t from-brand-navy-dark/70 via-transparent to-transparent opacity-0 transition group-hover:opacity-100">
              <p className="p-3 text-left text-xs font-medium text-white">
                {photo.caption}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4"
          onClick={() => setActiveId(null)}
        >
          <button
            onClick={() => setActiveId(null)}
            className="absolute right-4 top-4 text-3xl font-light text-white/70 transition hover:text-white"
            aria-label="Close"
          >
            &times;
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              showAt(activeIndex - 1);
            }}
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 px-3 py-2 text-2xl text-white transition hover:bg-white/20 sm:left-6"
            aria-label="Previous photo"
          >
            &larr;
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              showAt(activeIndex + 1);
            }}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 px-3 py-2 text-2xl text-white transition hover:bg-white/20 sm:right-6"
            aria-label="Next photo"
          >
            &rarr;
          </button>

          <div
            className="max-h-full max-w-2xl overflow-hidden rounded-sm bg-brand-navy-dark"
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
            <div className="p-4">
              <p className="font-heading font-semibold text-white">
                {activePhoto.caption}
              </p>
              <p className="mt-1 text-sm text-white/50">
                {formatDate(activePhoto.matchDate)}
                {activePhoto.opponent && <> &middot; vs {activePhoto.opponent}</>}
                {" "}&middot; {activePhoto.venue}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
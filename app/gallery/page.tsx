import gallery from "../../data/gallery.json";
import BackButton from "../components/BackButton";
import GalleryGrid from "../components/GalleryGrid";

export default function GalleryPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <BackButton href="/" label="Back to Home" />

      <p className="mt-6 font-heading text-sm font-semibold uppercase tracking-widest text-brand-blue">
        Mohammadpur Zone
      </p>
      <h1 className="mt-2 font-heading text-4xl font-bold text-brand-navy-dark">
        Gallery
      </h1>
      <p className="mt-3 max-w-xl text-brand-navy-dark/60">
        Moments from matchdays and training sessions. Click a photo for a
        closer look.
      </p>

      <GalleryGrid photos={gallery} />
    </main>
  );
}
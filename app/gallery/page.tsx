import { asc } from "drizzle-orm";
import { db } from "@/db";
import { gallery } from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import GalleryGrid from "../components/GalleryGrid";
import KineticText from "../components/KineticText";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const photos = await db.select().from(gallery).orderBy(asc(gallery.id));

  return (
    <main className="mx-auto max-w-6xl px-6 py-14">
      <div>
        <Badge variant="default">Mohammadpur Zone</Badge>
        <KineticText
          as="h1"
          triggerOnScroll={false}
          className="mt-3 font-heading text-4xl font-bold uppercase text-brand-snow sm:text-5xl"
        >
          Matchday Gallery
        </KineticText>
        <p className="mt-3 max-w-xl text-brand-snow/75">
          Moments from matchdays and training sessions. Click any photo for a
          closer look.
        </p>
      </div>

      <GalleryGrid photos={photos} />
    </main>
  );
}

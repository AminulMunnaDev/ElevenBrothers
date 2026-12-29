import { asc } from "drizzle-orm";
import { db } from "@/db";
import { venues } from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import KineticText from "../components/KineticText";
import VenuesShowcase from "./VenuesShowcase";

export const dynamic = "force-dynamic";

export default async function VenuesPage() {
  const allVenues = await db.select().from(venues).orderBy(asc(venues.id));

  return (
    <main className="mx-auto max-w-6xl px-6 py-14">
      <div>
        <Badge variant="default">Mohammadpur Zone</Badge>
        <KineticText
          as="h1"
          triggerOnScroll={false}
          className="mt-3 font-heading text-4xl font-bold uppercase text-brand-snow sm:text-5xl"
        >
          Home Venues
        </KineticText>
        <p className="mt-3 max-w-xl text-brand-snow/75">
          Every Thursday from 9:00 PM to 10:30 PM, the Mohammadpur squad takes
          the pitch at one of these grounds.
        </p>
      </div>

      <VenuesShowcase venues={allVenues} />
    </main>
  );
}

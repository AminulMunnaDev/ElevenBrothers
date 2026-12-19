import { asc } from "drizzle-orm";
import { db } from "@/db";
import { players } from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import PlayerTable from "./PlayerTable";
import KineticText from "../components/KineticText";

export const dynamic = "force-dynamic";

export default async function PlayersPage() {
  const allPlayers = await db
    .select()
    .from(players)
    .orderBy(asc(players.jerseyNumber));

  return (
    <main className="mx-auto max-w-6xl px-6 py-14">
      <div>
        <Badge variant="blue">Mohammadpur Zone</Badge>
        <KineticText
          as="h1"
          triggerOnScroll={false}
          className="mt-3 font-heading text-4xl font-bold uppercase text-white sm:text-5xl"
        >
          Squad Roster
        </KineticText>
        <p className="mt-3 max-w-xl text-white/60">
          {allPlayers.length} registered players. Click a column to sort, filter
          by position, switch between table and 3D tilt cards, or click any
          player for their radar chart &amp; full profile.
        </p>
      </div>

      <PlayerTable players={allPlayers} />
    </main>
  );
}

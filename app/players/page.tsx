import { asc } from "drizzle-orm";
import { db } from "@/db";
import { players, teams } from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import PlayerTable from "./PlayerTable";
import KineticText from "../components/KineticText";

export const dynamic = "force-dynamic";

export default async function PlayersPage() {
  const [allPlayers, teamRows] = await Promise.all([
    db.select().from(players).orderBy(asc(players.jerseyNumber)),
    db.select().from(teams).limit(1),
  ]);

  const team = teamRows[0];
  const playersWithRoles = allPlayers.map((p) => ({
    ...p,
    leadershipRole:
      team?.captainPlayerId === p.id
        ? ("captain" as const)
        : team?.viceCaptainPlayerId === p.id
        ? ("vice_captain" as const)
        : null,
  }));

  return (
    <main className="mx-auto max-w-6xl px-6 py-14">
      <div>
        <Badge variant="default">Mohammadpur Zone</Badge>
        <KineticText
          as="h1"
          triggerOnScroll={false}
          className="mt-3 font-heading text-4xl font-bold uppercase text-brand-snow sm:text-5xl"
        >
          Squad Roster
        </KineticText>
        <p className="mt-3 max-w-xl text-brand-snow/75">
          {allPlayers.length} registered players. Click a column to sort, filter
          by position, switch between table and 3D tilt cards, or click any
          player for their radar chart &amp; full profile.
        </p>
      </div>

      <PlayerTable players={playersWithRoles} />
    </main>
  );
}

import { db } from "@/db";
import { players, tournaments, venues } from "@/db/schema";
import WelcomeTunnel from "./components/WelcomeTunnel";

export const dynamic = "force-dynamic";

export default async function WelcomePage() {
  const [allPlayers, allVenues, allTournaments] = await Promise.all([
    db.select({ id: players.id, zone: players.zone }).from(players),
    db.select({ id: venues.id, zone: venues.zone }).from(venues),
    db.select({ id: tournaments.id }).from(tournaments),
  ]);

  const mpPlayersCount = allPlayers.filter(
    (p) => p.zone.toLowerCase() === "mohammadpur"
  ).length;
  const mpVenuesCount = allVenues.filter(
    (v) => v.zone.toLowerCase() === "mohammadpur"
  ).length;

  return (
    <main className="min-h-screen bg-[#07090F]">
      <WelcomeTunnel
        mpPlayersCount={mpPlayersCount}
        mpVenuesCount={mpVenuesCount}
        tournamentsCount={allTournaments.length}
      />
    </main>
  );
}

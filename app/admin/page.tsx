import { asc, desc } from "drizzle-orm";
import { db } from "@/db";
import {
  fixtures,
  gallery,
  joinRequests,
  players,
  teams,
  venues,
} from "@/db/schema";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import AdminLogin from "./components/AdminLogin";
import AdminDashboard from "./components/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return <AdminLogin />;
  }

  const [allPlayers, allFixtures, allVenues, teamRows, allPhotos, allRequests] =
    await Promise.all([
      db.select().from(players).orderBy(asc(players.jerseyNumber)),
      db.select().from(fixtures).orderBy(desc(fixtures.date)),
      db.select().from(venues).orderBy(asc(venues.id)),
      db.select().from(teams).limit(1),
      db.select().from(gallery).orderBy(desc(gallery.id)),
      db.select().from(joinRequests).orderBy(desc(joinRequests.createdAt)),
    ]);

  return (
    <AdminDashboard
      players={allPlayers}
      fixtures={allFixtures}
      venues={allVenues}
      team={teamRows[0] ?? null}
      photos={allPhotos}
      requests={allRequests.map((r) => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
      }))}
    />
  );
}

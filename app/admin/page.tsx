import { asc, desc } from "drizzle-orm";
import { db } from "@/db";
import {
  fixtures,
  gallery,
  joinRequests,
  playerRegistrations,
  players,
  teams,
  tournamentMatches,
  tournaments,
  tournamentTeams,
  venues,
  weeklyGames,
  zoneModerators,
} from "@/db/schema";
import { getAdminSession } from "@/lib/admin-auth";
import AdminLogin from "./components/AdminLogin";
import AdminDashboard from "./components/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    return <AdminLogin />;
  }

  const [
    allPlayers,
    allFixtures,
    allVenues,
    teamRows,
    allPhotos,
    allRequests,
    allRegistrations,
    allModerators,
    allTournaments,
    allTournamentTeams,
    allTournamentMatches,
    allWeeklyGames,
  ] = await Promise.all([
    db.select().from(players).orderBy(asc(players.jerseyNumber)),
    db.select().from(fixtures).orderBy(desc(fixtures.date)),
    db.select().from(venues).orderBy(asc(venues.id)),
    db.select().from(teams),
    db.select().from(gallery).orderBy(desc(gallery.id)),
    db.select().from(joinRequests).orderBy(desc(joinRequests.createdAt)),
    db
      .select()
      .from(playerRegistrations)
      .orderBy(desc(playerRegistrations.createdAt)),
    session.role === "admin"
      ? db.select().from(zoneModerators).orderBy(desc(zoneModerators.createdAt))
      : Promise.resolve([]),
    db.select().from(tournaments).orderBy(desc(tournaments.createdAt)),
    db.select().from(tournamentTeams).orderBy(asc(tournamentTeams.id)),
    db
      .select()
      .from(tournamentMatches)
      .orderBy(desc(tournamentMatches.matchDate)),
    db.select().from(weeklyGames).orderBy(desc(weeklyGames.matchDate)),
  ]);

  // Scope records to the moderator's assigned zone if signed in as Zone Moderator
  const isMod = session.role === "moderator";
  const modZone = isMod ? session.zone.toLowerCase() : null;

  const scopedPlayers = modZone
    ? allPlayers.filter((p) => p.zone.toLowerCase() === modZone)
    : allPlayers;

  const scopedVenues = modZone
    ? allVenues.filter((v) => v.zone.toLowerCase() === modZone)
    : allVenues;

  const scopedRegistrations = modZone
    ? allRegistrations.filter((r) => r.zone.toLowerCase() === modZone)
    : allRegistrations;

  const scopedTournaments = modZone
    ? allTournaments.filter((t) => t.zone.toLowerCase() === modZone)
    : allTournaments;
  const scopedTournamentIds = new Set(scopedTournaments.map((t) => t.id));
  const scopedTournamentTeams = allTournamentTeams.filter((t) =>
    scopedTournamentIds.has(t.tournamentId)
  );
  const scopedTournamentMatches = allTournamentMatches.filter((m) =>
    scopedTournamentIds.has(m.tournamentId)
  );
  const scopedWeeklyGames = modZone
    ? allWeeklyGames.filter((g) => g.zone.toLowerCase() === modZone)
    : allWeeklyGames;

  const team =
    (modZone
      ? teamRows.find((t) => t.zone.toLowerCase() === modZone)
      : teamRows[0]) ??
    teamRows[0] ??
    null;

  return (
    <AdminDashboard
      session={session}
      players={scopedPlayers}
      fixtures={allFixtures}
      venues={scopedVenues}
      team={team}
      photos={allPhotos}
      requests={allRequests.map((r) => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
      }))}
      registrations={scopedRegistrations.map((r) => ({
        id: r.id,
        phone: r.phone,
        fullName: r.fullName,
        nickname: r.nickname,
        jerseyNumber: r.jerseyNumber,
        positionsShort: r.positionsShort,
        age: r.age,
        height: r.height,
        weight: r.weight,
        preferredFoot: r.preferredFoot,
        zone: r.zone,
        previousTeam: r.previousTeam,
        photo: r.photo,
        guardianContact: r.guardianContact,
        bkashReference: r.bkashReference,
        bkashSenderPhone: r.bkashSenderPhone,
        status: r.status,
        rejectionReason: r.rejectionReason,
        approvedPlayerId: r.approvedPlayerId,
        reviewedBy: r.reviewedBy,
        createdAt: r.createdAt.toISOString(),
      }))}
      moderators={allModerators.map((m) => ({
        id: m.id,
        name: m.name,
        identifier: m.identifier,
        zone: m.zone,
        active: m.active,
        createdAt: m.createdAt.toISOString(),
      }))}
      tournaments={scopedTournaments.map((t) => ({
        id: t.id,
        name: t.name,
        zone: t.zone,
        season: t.season,
        format: t.format,
        status: t.status,
        startDate: t.startDate,
        description: t.description,
      }))}
      tournamentTeams={scopedTournamentTeams}
      tournamentMatches={scopedTournamentMatches}
      weeklyGames={scopedWeeklyGames.map((g) => ({
        id: g.id,
        title: g.title,
        zone: g.zone,
        matchDate: g.matchDate,
        matchTime: g.matchTime,
        venueId: g.venueId,
        teamAName: g.teamAName,
        teamBName: g.teamBName,
        teamAPlayerIds: g.teamAPlayerIds,
        teamBPlayerIds: g.teamBPlayerIds,
        status: g.status,
        scoreA: g.scoreA,
        scoreB: g.scoreB,
        mvpPlayerId: g.mvpPlayerId,
        events: g.events,
        notes: g.notes,
      }))}
    />
  );
}

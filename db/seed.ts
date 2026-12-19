import "./env";
import { sql } from "drizzle-orm";
import venuesData from "../data/venues.json";
import fixturesData from "../data/fixtures.json";
import playersData from "../data/players.json";
import galleryData from "../data/gallery.json";
import teamData from "../data/team.json";
import { db, pool } from "./index";
import { fixtures, gallery, players, teams, venues } from "./schema";

async function seed() {
  console.log("Seeding PostgreSQL database...");

  // 1. Venues (must come before fixtures and teams due to foreign keys)
  for (const v of venuesData) {
    await db
      .insert(venues)
      .values(v)
      .onConflictDoUpdate({
        target: venues.id,
        set: {
          name: v.name,
          address: v.address,
          area: v.area,
          zone: v.zone,
          surface: v.surface,
          capacity: v.capacity,
          playDay: v.playDay,
          playTime: v.playTime,
          notes: v.notes,
          latitude: v.latitude,
          longitude: v.longitude,
        },
      });
  }

  // 2. Fixtures
  for (const f of fixturesData) {
    await db
      .insert(fixtures)
      .values(f)
      .onConflictDoUpdate({
        target: fixtures.id,
        set: {
          date: f.date,
          time: f.time,
          opponentZone: f.opponentZone,
          opponentName: f.opponentName,
          venueId: f.venueId,
          status: f.status,
          scoreFor: f.scoreFor,
          scoreAgainst: f.scoreAgainst,
          result: f.result,
        },
      });
  }

  // 3. Players
  for (const p of playersData) {
    await db
      .insert(players)
      .values(p)
      .onConflictDoUpdate({
        target: players.id,
        set: {
          fullName: p.fullName,
          nickname: p.nickname,
          jerseyNumber: p.jerseyNumber,
          position: p.position,
          positionShort: p.positionShort,
          positions: p.positions,
          positionsShort: p.positionsShort,
          age: p.age,
          dateOfBirth: p.dateOfBirth,
          height: p.height,
          weight: p.weight,
          preferredFoot: p.preferredFoot,
          zone: p.zone,
          team: p.team,
          status: p.status,
          joinedDate: p.joinedDate,
          previousTeam: p.previousTeam,
          photo: p.photo,
          coverPhoto: p.coverPhoto,
          contact: p.contact,
          socialMedia: p.socialMedia,
          fitnessRating: p.fitnessRating,
          trainingAttendance: p.trainingAttendance,
          disciplinaryNotes: p.disciplinaryNotes,
          awards: p.awards,
          statsLifetime: p.statsLifetime,
          statsBySeason: p.statsBySeason,
        },
      });
  }

  // 4. Gallery
  for (const g of galleryData) {
    await db
      .insert(gallery)
      .values(g)
      .onConflictDoUpdate({
        target: gallery.id,
        set: {
          imageSeed: g.imageSeed,
          caption: g.caption,
          matchDate: g.matchDate,
          opponent: g.opponent,
          venue: g.venue,
        },
      });
  }

  // 5. Team
  await db
    .insert(teams)
    .values(teamData)
    .onConflictDoUpdate({
      target: teams.id,
      set: {
        name: teamData.name,
        zone: teamData.zone,
        club: teamData.club,
        founded: teamData.founded,
        homeVenueId: teamData.homeVenueId,
        playSchedule: teamData.playSchedule,
        stats: teamData.stats,
        rivalZones: teamData.rivalZones,
      },
    });

  // Sync serial sequences so future INSERTs don't collide with seeded IDs
  await db.execute(
    sql`SELECT setval(pg_get_serial_sequence('venues', 'id'), COALESCE((SELECT MAX(id) FROM venues), 1))`
  );
  await db.execute(
    sql`SELECT setval(pg_get_serial_sequence('fixtures', 'id'), COALESCE((SELECT MAX(id) FROM fixtures), 1))`
  );
  await db.execute(
    sql`SELECT setval(pg_get_serial_sequence('players', 'id'), COALESCE((SELECT MAX(id) FROM players), 1))`
  );
  await db.execute(
    sql`SELECT setval(pg_get_serial_sequence('gallery', 'id'), COALESCE((SELECT MAX(id) FROM gallery), 1))`
  );

  console.log(
    `Seeded ${venuesData.length} venues, ${fixturesData.length} fixtures, ${playersData.length} players, ${galleryData.length} gallery photos, and 1 team.`
  );
}

seed()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await pool.end();
  });

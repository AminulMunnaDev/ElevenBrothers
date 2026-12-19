"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import {
  fixtures,
  gallery,
  joinRequests,
  players,
  teams,
  venues,
  type PlayerLifetimeStats,
  type PlayerSeasonStats,
  type RivalZone,
  type TeamStats,
} from "@/db/schema";
import {
  clearAdminSession,
  createAdminSession,
  requireAdmin,
  verifyAdminPassword,
} from "@/lib/admin-auth";

export type ActionResult<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; error: string };

const POSITION_MAP: Record<string, string> = {
  GK: "Goalkeeper",
  CB: "Centre-Back",
  LB: "Left-Back",
  RB: "Right-Back",
  DM: "Defensive Midfield",
  CM: "Central Midfield",
  AM: "Attacking Midfield",
  LW: "Left Winger",
  RW: "Right Winger",
  CF: "Centre-Forward",
};

function revalidateAll(playerId?: number) {
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/players");
  if (playerId) revalidatePath(`/players/${playerId}`);
  revalidatePath("/fixtures");
  revalidatePath("/venues");
  revalidatePath("/squad");
  revalidatePath("/gallery");
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export async function loginAdmin(password: string): Promise<ActionResult> {
  if (!password || !verifyAdminPassword(password)) {
    return { ok: false, error: "Incorrect admin password." };
  }
  await createAdminSession();
  revalidatePath("/admin");
  return { ok: true };
}

export async function logoutAdmin(): Promise<ActionResult> {
  await clearAdminSession();
  revalidatePath("/admin");
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Players & Stats
// ---------------------------------------------------------------------------

export type SavePlayerInput = {
  id?: number;
  fullName: string;
  nickname: string | null;
  jerseyNumber: number;
  positionsShort: string[];
  age: number;
  dateOfBirth: string | null;
  height: number | null;
  weight: number | null;
  preferredFoot: string;
  zone: string;
  team: string;
  status: string;
  joinedDate: string | null;
  previousTeam: string | null;
  photo: string | null;
  phone: string | null;
  guardianContact: string | null;
  facebook: string | null;
  instagram: string | null;
  youtube: string | null;
  fitnessRating: number | null;
  trainingAttendance: number | null;
  awards: string[];
  statsLifetime: PlayerLifetimeStats;
  statsBySeason: PlayerSeasonStats[];
};

export async function savePlayer(
  input: SavePlayerInput
): Promise<ActionResult<{ id: number }>> {
  try {
    await requireAdmin();

    const fullName = input.fullName.trim();
    if (!fullName) return { ok: false, error: "Player full name is required." };

    const positionsShort =
      input.positionsShort.length > 0 ? input.positionsShort : ["CM"];
    const positions = positionsShort.map((s) => POSITION_MAP[s] ?? s);
    const positionShort = positionsShort[0];
    const position = positions[0];

    const payload = {
      fullName,
      nickname: input.nickname?.trim() || null,
      jerseyNumber: Number(input.jerseyNumber) || 0,
      position,
      positionShort,
      positions,
      positionsShort,
      age: Number(input.age) || 18,
      dateOfBirth: input.dateOfBirth?.trim() || null,
      height: input.height != null && Number.isFinite(input.height) ? Number(input.height) : null,
      weight: input.weight != null && Number.isFinite(input.weight) ? Number(input.weight) : null,
      preferredFoot: input.preferredFoot.trim() || "Right",
      zone: input.zone.trim() || "Mohammadpur",
      team: input.team.trim() || "Mohammadpur Main Squad",
      status: input.status.trim() || "Active",
      joinedDate: input.joinedDate?.trim() || null,
      previousTeam: input.previousTeam?.trim() || null,
      photo: input.photo?.trim() || null,
      contact: {
        phone: input.phone?.trim() || null,
        guardianContact: input.guardianContact?.trim() || null,
        nid: null,
      },
      socialMedia: {
        facebook: input.facebook?.trim() || null,
        instagram: input.instagram?.trim() || null,
        youtube: input.youtube?.trim() || null,
      },
      fitnessRating:
        input.fitnessRating != null && Number.isFinite(input.fitnessRating)
          ? Math.max(0, Math.min(100, Number(input.fitnessRating)))
          : null,
      trainingAttendance:
        input.trainingAttendance != null &&
        Number.isFinite(input.trainingAttendance)
          ? Math.max(0, Math.min(100, Number(input.trainingAttendance)))
          : null,
      awards: input.awards.map((a) => a.trim()).filter(Boolean),
      statsLifetime: {
        matches: Math.max(0, Number(input.statsLifetime.matches) || 0),
        goals: Math.max(0, Number(input.statsLifetime.goals) || 0),
        assists: Math.max(0, Number(input.statsLifetime.assists) || 0),
        yellowCards: Math.max(0, Number(input.statsLifetime.yellowCards) || 0),
        redCards: Math.max(0, Number(input.statsLifetime.redCards) || 0),
      },
      statsBySeason: input.statsBySeason.map((s) => ({
        season: s.season.trim() || "2026",
        competition: s.competition.trim() || "Mohammadpur Zone League",
        matches: Math.max(0, Number(s.matches) || 0),
        goals: Math.max(0, Number(s.goals) || 0),
        assists: Math.max(0, Number(s.assists) || 0),
        yellowCards: Math.max(0, Number(s.yellowCards) || 0),
        redCards: Math.max(0, Number(s.redCards) || 0),
      })),
    };

    if (input.id) {
      await db.update(players).set(payload).where(eq(players.id, input.id));
      revalidateAll(input.id);
      return { ok: true, data: { id: input.id } };
    }

    const [created] = await db
      .insert(players)
      .values({
        ...payload,
        coverPhoto: null,
        disciplinaryNotes: null,
      })
      .returning({ id: players.id });

    revalidateAll(created.id);
    return { ok: true, data: { id: created.id } };
  } catch (err) {
    console.error("savePlayer error:", err);
    return { ok: false, error: "Failed to save player." };
  }
}

export async function quickBumpPlayerStat(
  playerId: number,
  field: "matches" | "goals" | "assists"
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const [player] = await db
      .select()
      .from(players)
      .where(eq(players.id, playerId))
      .limit(1);
    if (!player) return { ok: false, error: "Player not found." };

    const updatedStats: PlayerLifetimeStats = {
      ...player.statsLifetime,
      [field]: (player.statsLifetime[field] ?? 0) + 1,
    };

    await db
      .update(players)
      .set({ statsLifetime: updatedStats })
      .where(eq(players.id, playerId));

    revalidateAll(playerId);
    return { ok: true };
  } catch (err) {
    console.error("quickBumpPlayerStat error:", err);
    return { ok: false, error: "Failed to update stat." };
  }
}

export async function deletePlayer(playerId: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    await db.delete(players).where(eq(players.id, playerId));
    revalidateAll(playerId);
    return { ok: true };
  } catch (err) {
    console.error("deletePlayer error:", err);
    return { ok: false, error: "Failed to delete player." };
  }
}

// ---------------------------------------------------------------------------
// Fixtures & Results
// ---------------------------------------------------------------------------

export type SaveFixtureInput = {
  id?: number;
  date: string;
  time: string;
  opponentName: string;
  opponentZone: string;
  venueId: number | null;
  status: "upcoming" | "completed";
  scoreFor: number | null;
  scoreAgainst: number | null;
};

export async function saveFixture(
  input: SaveFixtureInput
): Promise<ActionResult> {
  try {
    await requireAdmin();

    const opponentName = input.opponentName.trim();
    const opponentZone = input.opponentZone.trim();
    if (!input.date || !opponentName || !opponentZone) {
      return { ok: false, error: "Date, opponent name, and zone are required." };
    }

    const isCompleted = input.status === "completed";
    const scoreFor = isCompleted ? Number(input.scoreFor ?? 0) : null;
    const scoreAgainst = isCompleted ? Number(input.scoreAgainst ?? 0) : null;
    const result =
      isCompleted && scoreFor !== null && scoreAgainst !== null
        ? scoreFor > scoreAgainst
          ? "W"
          : scoreFor < scoreAgainst
          ? "L"
          : "D"
        : null;

    const payload = {
      date: input.date,
      time: input.time.trim() || "9:00 PM",
      opponentName,
      opponentZone,
      venueId: input.venueId || null,
      status: input.status,
      scoreFor,
      scoreAgainst,
      result,
    };

    if (input.id) {
      await db.update(fixtures).set(payload).where(eq(fixtures.id, input.id));
    } else {
      await db.insert(fixtures).values(payload);
    }

    revalidateAll();
    return { ok: true };
  } catch (err) {
    console.error("saveFixture error:", err);
    return { ok: false, error: "Failed to save fixture." };
  }
}

export async function deleteFixture(fixtureId: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    await db.delete(fixtures).where(eq(fixtures.id, fixtureId));
    revalidateAll();
    return { ok: true };
  } catch (err) {
    console.error("deleteFixture error:", err);
    return { ok: false, error: "Failed to delete fixture." };
  }
}

// ---------------------------------------------------------------------------
// Venues (Fields)
// ---------------------------------------------------------------------------

export type SaveVenueInput = {
  id?: number;
  name: string;
  address: string;
  area: string;
  zone: string;
  surface: string;
  capacity: string;
  playDay: string;
  playTime: string;
  notes: string;
  latitude: number | null;
  longitude: number | null;
};

export async function saveVenue(input: SaveVenueInput): Promise<ActionResult> {
  try {
    await requireAdmin();

    const name = input.name.trim();
    if (!name) return { ok: false, error: "Venue name is required." };

    const lat =
      input.latitude != null && Number.isFinite(input.latitude)
        ? Number(input.latitude)
        : null;
    const lng =
      input.longitude != null && Number.isFinite(input.longitude)
        ? Number(input.longitude)
        : null;

    const payload = {
      name,
      address: input.address.trim() || "Mohammadpur",
      area: input.area.trim() || "Mohammadpur",
      zone: input.zone.trim() || "Mohammadpur",
      surface: input.surface.trim() || "Artificial Turf",
      capacity: input.capacity.trim() || "5-a-side / 7-a-side",
      playDay: input.playDay.trim() || "Thursday",
      playTime: input.playTime.trim() || "9:00 PM - 10:30 PM",
      notes: input.notes.trim(),
      latitude: lat,
      longitude: lng,
    };

    if (input.id) {
      await db.update(venues).set(payload).where(eq(venues.id, input.id));
    } else {
      await db.insert(venues).values(payload);
    }

    revalidateAll();
    return { ok: true };
  } catch (err) {
    console.error("saveVenue error:", err);
    return { ok: false, error: "Failed to save venue." };
  }
}

export async function deleteVenue(venueId: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    await db.delete(venues).where(eq(venues.id, venueId));
    revalidateAll();
    return { ok: true };
  } catch (err) {
    console.error("deleteVenue error:", err);
    return { ok: false, error: "Failed to delete venue." };
  }
}

// ---------------------------------------------------------------------------
// Team / Squad Stats
// ---------------------------------------------------------------------------

export type UpdateTeamInput = {
  id: string;
  name: string;
  zone: string;
  club: string;
  founded: number;
  homeVenueId: number | null;
  playSchedule: string;
  stats: TeamStats;
  rivalZones: RivalZone[];
};

export async function updateTeam(input: UpdateTeamInput): Promise<ActionResult> {
  try {
    await requireAdmin();

    await db
      .update(teams)
      .set({
        name: input.name.trim(),
        zone: input.zone.trim(),
        club: input.club.trim(),
        founded: Number(input.founded) || 2024,
        homeVenueId: input.homeVenueId || null,
        playSchedule: input.playSchedule.trim(),
        stats: {
          matchesPlayed: Math.max(0, Number(input.stats.matchesPlayed) || 0),
          wins: Math.max(0, Number(input.stats.wins) || 0),
          draws: Math.max(0, Number(input.stats.draws) || 0),
          losses: Math.max(0, Number(input.stats.losses) || 0),
          goalsFor: Math.max(0, Number(input.stats.goalsFor) || 0),
          goalsAgainst: Math.max(0, Number(input.stats.goalsAgainst) || 0),
        },
        rivalZones: input.rivalZones
          .filter((r) => r.zone.trim().length > 0)
          .map((r) => ({
            zone: r.zone.trim(),
            matchesPlayed: Math.max(0, Number(r.matchesPlayed) || 0),
            record: r.record.trim() || "0W 0D 0L",
          })),
      })
      .where(eq(teams.id, input.id));

    revalidateAll();
    return { ok: true };
  } catch (err) {
    console.error("updateTeam error:", err);
    return { ok: false, error: "Failed to update team stats." };
  }
}

// ---------------------------------------------------------------------------
// Gallery
// ---------------------------------------------------------------------------

export type SaveGalleryInput = {
  id?: number;
  imageSeed: string;
  caption: string;
  matchDate: string;
  opponent: string | null;
  venue: string;
};

export async function saveGalleryPhoto(
  input: SaveGalleryInput
): Promise<ActionResult> {
  try {
    await requireAdmin();

    const caption = input.caption.trim();
    const imageSeed = input.imageSeed.trim();
    if (!caption || !imageSeed || !input.matchDate) {
      return { ok: false, error: "Caption, image seed, and date are required." };
    }

    const payload = {
      imageSeed,
      caption,
      matchDate: input.matchDate,
      opponent: input.opponent?.trim() || null,
      venue: input.venue.trim() || "Go 7 Turf",
    };

    if (input.id) {
      await db.update(gallery).set(payload).where(eq(gallery.id, input.id));
    } else {
      await db.insert(gallery).values(payload);
    }

    revalidateAll();
    return { ok: true };
  } catch (err) {
    console.error("saveGalleryPhoto error:", err);
    return { ok: false, error: "Failed to save gallery photo." };
  }
}

export async function deleteGalleryPhoto(photoId: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    await db.delete(gallery).where(eq(gallery.id, photoId));
    revalidateAll();
    return { ok: true };
  } catch (err) {
    console.error("deleteGalleryPhoto error:", err);
    return { ok: false, error: "Failed to delete photo." };
  }
}

// ---------------------------------------------------------------------------
// Join Requests
// ---------------------------------------------------------------------------

export async function deleteJoinRequest(requestId: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    await db.delete(joinRequests).where(eq(joinRequests.id, requestId));
    revalidatePath("/admin");
    return { ok: true };
  } catch (err) {
    console.error("deleteJoinRequest error:", err);
    return { ok: false, error: "Failed to remove join request." };
  }
}

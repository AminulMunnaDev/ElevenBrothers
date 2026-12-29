"use server";

import path from "path";
import { unlink } from "fs/promises";
import { eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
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
  type MatchPlayerEvent,
  type PlayerLifetimeStats,
  type PlayerSeasonStats,
  type RivalZone,
  type TeamStats,
} from "@/db/schema";
import {
  canManageZone,
  clearAdminSession,
  createAdminSession,
  requireAdmin,
  requireSuperAdmin,
  verifyAdminPassword,
} from "@/lib/admin-auth";
import { hashPassword, verifyPassword } from "@/lib/password";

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
  revalidatePath("/mohammadpur");
  revalidatePath("/players");
  if (playerId) revalidatePath(`/players/${playerId}`);
  revalidatePath("/fixtures");
  revalidatePath("/venues");
  revalidatePath("/squad");
  revalidatePath("/gallery");
  revalidatePath("/tournaments");
  revalidatePath("/weekly");
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export async function loginAdmin(password: string): Promise<ActionResult> {
  if (!password || !verifyAdminPassword(password)) {
    return { ok: false, error: "Incorrect admin password." };
  }
  await createAdminSession({
    role: "admin",
    name: "Club Admin",
    zone: null,
    moderatorId: null,
  });
  revalidatePath("/admin");
  return { ok: true };
}

export async function loginModerator(
  rawIdentifier: string,
  password: string
): Promise<ActionResult> {
  try {
    const identifier = rawIdentifier.trim().toLowerCase();
    if (!identifier || !password) {
      return { ok: false, error: "Phone/email and password are required." };
    }

    const [mod] = await db
      .select()
      .from(zoneModerators)
      .where(eq(zoneModerators.identifier, identifier))
      .limit(1);

    if (!mod || !verifyPassword(password, mod.passwordHash)) {
      return { ok: false, error: "Invalid moderator credentials." };
    }

    if (!mod.active) {
      return {
        ok: false,
        error: "This moderator account is currently disabled by Club Admin.",
      };
    }

    await createAdminSession({
      role: "moderator",
      name: mod.name,
      zone: mod.zone,
      moderatorId: mod.id,
    });
    revalidatePath("/admin");
    return { ok: true };
  } catch (err) {
    console.error("loginModerator error:", err);
    return { ok: false, error: "Failed to sign in as moderator." };
  }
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
  captainPlayerId: number | null;
  viceCaptainPlayerId: number | null;
  playSchedule: string;
  stats: TeamStats;
  rivalZones: RivalZone[];
};

export async function updateTeam(input: UpdateTeamInput): Promise<ActionResult> {
  try {
    const session = await requireAdmin();
    if (!canManageZone(session, input.zone)) {
      return {
        ok: false,
        error: `You can only manage ${session.zone} Zone.`,
      };
    }

    if (
      input.captainPlayerId &&
      input.viceCaptainPlayerId &&
      input.captainPlayerId === input.viceCaptainPlayerId
    ) {
      return {
        ok: false,
        error: "Captain and Vice Captain must be two different players.",
      };
    }

    await db
      .update(teams)
      .set({
        name: input.name.trim(),
        zone: input.zone.trim(),
        club: input.club.trim(),
        founded: Number(input.founded) || 2024,
        homeVenueId: input.homeVenueId || null,
        captainPlayerId: input.captainPlayerId || null,
        viceCaptainPlayerId: input.viceCaptainPlayerId || null,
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

async function removeLocalGalleryFile(imageSeed: string) {
  if (!imageSeed.startsWith("/uploads/gallery/")) return;
  const baseName = path.basename(imageSeed);
  const fullPath = path.join(
    process.cwd(),
    "public",
    "uploads",
    "gallery",
    baseName
  );
  try {
    await unlink(fullPath);
  } catch {
    // Ignore if file was already removed
  }
}

export async function saveGalleryPhotosBulk(
  items: SaveGalleryInput[]
): Promise<ActionResult<{ count: number }>> {
  try {
    await requireAdmin();

    const rows = items
      .map((item) => ({
        imageSeed: item.imageSeed.trim(),
        caption: item.caption.trim(),
        matchDate: item.matchDate.trim(),
        opponent: item.opponent?.trim() || null,
        venue: item.venue.trim() || "Go 7 Turf",
      }))
      .filter((r) => r.imageSeed && r.caption && r.matchDate);

    if (rows.length === 0) {
      return { ok: false, error: "At least one valid photo is required." };
    }

    await db.insert(gallery).values(rows);
    revalidateAll();
    return { ok: true, data: { count: rows.length } };
  } catch (err) {
    console.error("saveGalleryPhotosBulk error:", err);
    return { ok: false, error: "Failed to save gallery photos." };
  }
}

export async function deleteGalleryPhoto(photoId: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    const [existing] = await db
      .select({ imageSeed: gallery.imageSeed })
      .from(gallery)
      .where(eq(gallery.id, photoId))
      .limit(1);

    await db.delete(gallery).where(eq(gallery.id, photoId));
    if (existing) {
      await removeLocalGalleryFile(existing.imageSeed);
    }
    revalidateAll();
    return { ok: true };
  } catch (err) {
    console.error("deleteGalleryPhoto error:", err);
    return { ok: false, error: "Failed to delete photo." };
  }
}

export async function deleteGalleryPhotos(
  photoIds: number[]
): Promise<ActionResult<{ count: number }>> {
  try {
    await requireAdmin();
    const ids = Array.from(
      new Set(photoIds.filter((id) => Number.isInteger(id) && id > 0))
    );
    if (ids.length === 0) {
      return { ok: false, error: "No photos selected." };
    }

    const existing = await db
      .select({ imageSeed: gallery.imageSeed })
      .from(gallery)
      .where(inArray(gallery.id, ids));

    await db.delete(gallery).where(inArray(gallery.id, ids));
    await Promise.all(
      existing.map((row) => removeLocalGalleryFile(row.imageSeed))
    );

    revalidateAll();
    return { ok: true, data: { count: ids.length } };
  } catch (err) {
    console.error("deleteGalleryPhotos error:", err);
    return { ok: false, error: "Failed to delete selected photos." };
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

// ---------------------------------------------------------------------------
// Player Registration Approvals (bKash Verification -> Official Player List)
// ---------------------------------------------------------------------------

export async function approvePlayerRegistration(
  registrationId: number
): Promise<ActionResult<{ playerId: number }>> {
  try {
    const session = await requireAdmin();

    const [reg] = await db
      .select()
      .from(playerRegistrations)
      .where(eq(playerRegistrations.id, registrationId))
      .limit(1);

    if (!reg) {
      return { ok: false, error: "Registration request not found." };
    }

    if (!canManageZone(session, reg.zone)) {
      return {
        ok: false,
        error: `You can only approve players for ${session.zone} Zone.`,
      };
    }

    if (reg.status === "approved" && reg.approvedPlayerId) {
      return { ok: true, data: { playerId: reg.approvedPlayerId } };
    }

    // Ensure jersey number is unique if already taken
    const existingPlayers = await db
      .select({ jerseyNumber: players.jerseyNumber })
      .from(players);
    const takenJerseys = new Set(existingPlayers.map((p) => p.jerseyNumber));
    let assignedJersey = reg.jerseyNumber;
    if (takenJerseys.has(assignedJersey) || assignedJersey <= 0) {
      let next = Math.max(1, assignedJersey);
      while (takenJerseys.has(next)) next++;
      assignedJersey = next;
    }

    const positionsShort =
      reg.positionsShort.length > 0 ? reg.positionsShort : ["CM"];
    const positions = positionsShort.map((s) => POSITION_MAP[s] ?? s);

    const [createdPlayer] = await db
      .insert(players)
      .values({
        fullName: reg.fullName,
        nickname: reg.nickname,
        jerseyNumber: assignedJersey,
        position: positions[0],
        positionShort: positionsShort[0],
        positions,
        positionsShort,
        age: reg.age,
        dateOfBirth: reg.dateOfBirth,
        height: reg.height,
        weight: reg.weight,
        preferredFoot: reg.preferredFoot,
        zone: reg.zone,
        team: `${reg.zone} Main Squad`,
        status: "Active",
        joinedDate: new Date().toISOString().slice(0, 10),
        previousTeam: reg.previousTeam,
        photo: reg.photo,
        coverPhoto: null,
        contact: {
          phone: reg.phone,
          guardianContact: reg.guardianContact,
          nid: null,
        },
        socialMedia: {
          facebook: reg.facebook,
          instagram: reg.instagram,
          youtube: reg.youtube,
        },
        fitnessRating: null,
        trainingAttendance: null,
        disciplinaryNotes: null,
        awards: [],
        statsLifetime: {
          matches: 0,
          goals: 0,
          assists: 0,
          yellowCards: 0,
          redCards: 0,
        },
        statsBySeason: [
          {
            season: String(new Date().getFullYear()),
            competition: `${reg.zone} Zone League`,
            matches: 0,
            goals: 0,
            assists: 0,
            yellowCards: 0,
            redCards: 0,
          },
        ],
      })
      .returning({ id: players.id });

    await db
      .update(playerRegistrations)
      .set({
        status: "approved",
        rejectionReason: null,
        approvedPlayerId: createdPlayer.id,
        reviewedBy: session.name,
        reviewedAt: new Date(),
      })
      .where(eq(playerRegistrations.id, reg.id));

    revalidateAll(createdPlayer.id);
    revalidatePath("/account");
    return { ok: true, data: { playerId: createdPlayer.id } };
  } catch (err) {
    console.error("approvePlayerRegistration error:", err);
    return { ok: false, error: "Failed to approve player registration." };
  }
}

export async function rejectPlayerRegistration(
  registrationId: number,
  reason: string
): Promise<ActionResult> {
  try {
    const session = await requireAdmin();

    const [reg] = await db
      .select()
      .from(playerRegistrations)
      .where(eq(playerRegistrations.id, registrationId))
      .limit(1);

    if (!reg) return { ok: false, error: "Registration not found." };
    if (!canManageZone(session, reg.zone)) {
      return {
        ok: false,
        error: `You can only review players for ${session.zone} Zone.`,
      };
    }

    await db
      .update(playerRegistrations)
      .set({
        status: "rejected",
        rejectionReason:
          reason.trim() ||
          "bKash reference could not be verified. Please check your TrxID and resubmit.",
        reviewedBy: session.name,
        reviewedAt: new Date(),
      })
      .where(eq(playerRegistrations.id, registrationId));

    revalidatePath("/admin");
    revalidatePath("/account");
    return { ok: true };
  } catch (err) {
    console.error("rejectPlayerRegistration error:", err);
    return { ok: false, error: "Failed to reject registration." };
  }
}

export async function deletePlayerRegistration(
  registrationId: number
): Promise<ActionResult> {
  try {
    const session = await requireAdmin();
    const [reg] = await db
      .select()
      .from(playerRegistrations)
      .where(eq(playerRegistrations.id, registrationId))
      .limit(1);

    if (!reg) return { ok: false, error: "Registration not found." };
    if (!canManageZone(session, reg.zone)) {
      return {
        ok: false,
        error: `You can only manage ${session.zone} Zone.`,
      };
    }

    await db
      .delete(playerRegistrations)
      .where(eq(playerRegistrations.id, registrationId));
    revalidatePath("/admin");
    revalidatePath("/account");
    return { ok: true };
  } catch (err) {
    console.error("deletePlayerRegistration error:", err);
    return { ok: false, error: "Failed to delete registration." };
  }
}

// ---------------------------------------------------------------------------
// Zone Moderators (Super Admin Only)
// ---------------------------------------------------------------------------

export async function createZoneModerator(input: {
  name: string;
  identifier: string;
  zone: string;
  password: string;
}): Promise<ActionResult> {
  try {
    await requireSuperAdmin();

    const name = input.name.trim();
    const identifier = input.identifier.trim().toLowerCase();
    const zone = input.zone.trim() || "Mohammadpur";
    const password = input.password;

    if (!name || !identifier) {
      return { ok: false, error: "Name and phone/email login ID are required." };
    }
    if (!password || password.length < 6) {
      return {
        ok: false,
        error: "Moderator password must be at least 6 characters.",
      };
    }

    const existing = await db
      .select({ id: zoneModerators.id })
      .from(zoneModerators)
      .where(eq(zoneModerators.identifier, identifier))
      .limit(1);

    if (existing.length > 0) {
      return {
        ok: false,
        error: "A moderator with that phone/email already exists.",
      };
    }

    await db.insert(zoneModerators).values({
      name,
      identifier,
      zone,
      passwordHash: hashPassword(password),
      active: true,
    });

    revalidatePath("/admin");
    return { ok: true };
  } catch (err) {
    console.error("createZoneModerator error:", err);
    return { ok: false, error: "Failed to create zone moderator." };
  }
}

export async function toggleZoneModeratorActive(
  moderatorId: number,
  active: boolean
): Promise<ActionResult> {
  try {
    await requireSuperAdmin();
    await db
      .update(zoneModerators)
      .set({ active })
      .where(eq(zoneModerators.id, moderatorId));
    revalidatePath("/admin");
    return { ok: true };
  } catch (err) {
    console.error("toggleZoneModeratorActive error:", err);
    return { ok: false, error: "Failed to update moderator status." };
  }
}

export async function deleteZoneModerator(
  moderatorId: number
): Promise<ActionResult> {
  try {
    await requireSuperAdmin();
    await db
      .delete(zoneModerators)
      .where(eq(zoneModerators.id, moderatorId));
    revalidatePath("/admin");
    return { ok: true };
  } catch (err) {
    console.error("deleteZoneModerator error:", err);
    return { ok: false, error: "Failed to remove moderator." };
  }
}

// ---------------------------------------------------------------------------
// Tournaments (Registered Players Only · Multi-Team · Pro Stats Control)
// ---------------------------------------------------------------------------

export async function saveTournament(input: {
  id?: number;
  name: string;
  zone: string;
  season: string;
  format: string;
  status: "upcoming" | "active" | "completed";
  startDate: string;
  description?: string | null;
}): Promise<ActionResult<{ id: number }>> {
  try {
    const session = await requireAdmin();
    const zone = input.zone.trim() || "Mohammadpur";
    if (!canManageZone(session, zone)) {
      return { ok: false, error: `You can only manage ${session.zone} Zone.` };
    }

    const name = input.name.trim();
    if (!name || !input.startDate) {
      return { ok: false, error: "Tournament name and start date are required." };
    }

    const payload = {
      name,
      zone,
      season: input.season.trim() || "2026",
      format: input.format.trim() || "8v8",
      status: input.status,
      startDate: input.startDate,
      description: input.description?.trim() || null,
    };

    if (input.id) {
      await db
        .update(tournaments)
        .set(payload)
        .where(eq(tournaments.id, input.id));
      revalidateAll();
      return { ok: true, data: { id: input.id } };
    }

    const [created] = await db
      .insert(tournaments)
      .values(payload)
      .returning({ id: tournaments.id });
    revalidateAll();
    return { ok: true, data: { id: created.id } };
  } catch (err) {
    console.error("saveTournament error:", err);
    return { ok: false, error: "Failed to save tournament." };
  }
}

export async function deleteTournament(id: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    await db.delete(tournaments).where(eq(tournaments.id, id));
    revalidateAll();
    return { ok: true };
  } catch (err) {
    console.error("deleteTournament error:", err);
    return { ok: false, error: "Failed to delete tournament." };
  }
}

export async function saveTournamentTeam(input: {
  id?: number;
  tournamentId: number;
  name: string;
  color: string;
  captainPlayerId: number | null;
  playerIds: number[];
}): Promise<ActionResult> {
  try {
    await requireAdmin();

    const name = input.name.trim();
    if (!name) return { ok: false, error: "Team name is required." };

    const uniqueIds = Array.from(
      new Set(input.playerIds.filter((id) => Number.isInteger(id) && id > 0))
    );

    // Verify all selected players exist in the registered players table
    if (uniqueIds.length > 0) {
      const validRows = await db
        .select({ id: players.id })
        .from(players)
        .where(inArray(players.id, uniqueIds));
      if (validRows.length !== uniqueIds.length) {
        return {
          ok: false,
          error: "Only registered players can be added to a tournament team.",
        };
      }
    }

    const captainId =
      input.captainPlayerId && uniqueIds.includes(input.captainPlayerId)
        ? input.captainPlayerId
        : null;

    const payload = {
      tournamentId: input.tournamentId,
      name,
      color: input.color.trim() || "#0047AB",
      captainPlayerId: captainId,
      playerIds: uniqueIds,
    };

    if (input.id) {
      await db
        .update(tournamentTeams)
        .set(payload)
        .where(eq(tournamentTeams.id, input.id));
    } else {
      await db.insert(tournamentTeams).values(payload);
    }

    revalidateAll();
    return { ok: true };
  } catch (err) {
    console.error("saveTournamentTeam error:", err);
    return { ok: false, error: "Failed to save tournament team." };
  }
}

export async function deleteTournamentTeam(id: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    await db.delete(tournamentTeams).where(eq(tournamentTeams.id, id));
    revalidateAll();
    return { ok: true };
  } catch (err) {
    console.error("deleteTournamentTeam error:", err);
    return { ok: false, error: "Failed to delete tournament team." };
  }
}

export async function saveTournamentMatch(input: {
  id?: number;
  tournamentId: number;
  stage: string;
  matchDate: string;
  matchTime: string;
  venueId: number | null;
  teamAId: number;
  teamBId: number;
  status: "upcoming" | "completed";
  scoreA: number | null;
  scoreB: number | null;
  mvpPlayerId: number | null;
  events: MatchPlayerEvent[];
  syncCareerStats?: boolean;
}): Promise<ActionResult> {
  try {
    await requireAdmin();

    if (!input.teamAId || !input.teamBId || input.teamAId === input.teamBId) {
      return { ok: false, error: "Select two different tournament teams." };
    }

    const cleanEvents: MatchPlayerEvent[] = input.events
      .filter((e) => Number.isInteger(e.playerId) && e.playerId > 0)
      .map((e) => ({
        playerId: e.playerId,
        teamSide: (e.teamSide === "B" ? "B" : "A") as "A" | "B",
        goals: Math.max(0, Number(e.goals) || 0),
        assists: Math.max(0, Number(e.assists) || 0),
        yellowCards: Math.max(0, Number(e.yellowCards) || 0),
        redCards: Math.max(0, Number(e.redCards) || 0),
      }))
      .filter(
        (e) =>
          e.goals > 0 || e.assists > 0 || e.yellowCards > 0 || e.redCards > 0
      );

    const isCompleted = input.status === "completed";

    let alreadySynced = false;
    if (input.id) {
      const [existing] = await db
        .select({ statsSynced: tournamentMatches.statsSynced })
        .from(tournamentMatches)
        .where(eq(tournamentMatches.id, input.id))
        .limit(1);
      alreadySynced = Boolean(existing?.statsSynced);
    }

    const shouldSyncNow =
      isCompleted && Boolean(input.syncCareerStats) && !alreadySynced;

    const payload = {
      tournamentId: input.tournamentId,
      stage: input.stage.trim() || "Group Stage",
      matchDate: input.matchDate,
      matchTime: input.matchTime.trim() || "9:00 PM",
      venueId: input.venueId || null,
      teamAId: input.teamAId,
      teamBId: input.teamBId,
      status: input.status,
      scoreA: isCompleted ? Math.max(0, Number(input.scoreA ?? 0)) : null,
      scoreB: isCompleted ? Math.max(0, Number(input.scoreB ?? 0)) : null,
      mvpPlayerId: isCompleted ? input.mvpPlayerId || null : null,
      events: isCompleted ? cleanEvents : [],
      statsSynced: alreadySynced || shouldSyncNow,
    };

    if (input.id) {
      await db
        .update(tournamentMatches)
        .set(payload)
        .where(eq(tournamentMatches.id, input.id));
    } else {
      await db.insert(tournamentMatches).values(payload);
    }

    // Sync match appearances, goals, assists, and cards into official player career stats
    if (shouldSyncNow) {
      const [teamRows] = await Promise.all([
        db
          .select()
          .from(tournamentTeams)
          .where(inArray(tournamentTeams.id, [input.teamAId, input.teamBId])),
      ]);
      const rosterIds = Array.from(
        new Set(teamRows.flatMap((t) => t.playerIds))
      );
      const eventMap = new Map(cleanEvents.map((e) => [e.playerId, e]));
      const affectedIds = Array.from(
        new Set([...rosterIds, ...cleanEvents.map((e) => e.playerId)])
      );

      if (affectedIds.length > 0) {
        const playerRows = await db
          .select()
          .from(players)
          .where(inArray(players.id, affectedIds));

        for (const p of playerRows) {
          const ev = eventMap.get(p.id);
          const updated: PlayerLifetimeStats = {
            matches: (p.statsLifetime.matches ?? 0) + 1,
            goals: (p.statsLifetime.goals ?? 0) + (ev?.goals ?? 0),
            assists: (p.statsLifetime.assists ?? 0) + (ev?.assists ?? 0),
            yellowCards:
              (p.statsLifetime.yellowCards ?? 0) + (ev?.yellowCards ?? 0),
            redCards: (p.statsLifetime.redCards ?? 0) + (ev?.redCards ?? 0),
          };
          await db
            .update(players)
            .set({ statsLifetime: updated })
            .where(eq(players.id, p.id));
        }
      }
    }

    revalidateAll();
    return { ok: true };
  } catch (err) {
    console.error("saveTournamentMatch error:", err);
    return { ok: false, error: "Failed to save tournament match." };
  }
}

export async function deleteTournamentMatch(id: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    await db.delete(tournamentMatches).where(eq(tournamentMatches.id, id));
    revalidateAll();
    return { ok: true };
  } catch (err) {
    console.error("deleteTournamentMatch error:", err);
    return { ok: false, error: "Failed to delete tournament match." };
  }
}

// ---------------------------------------------------------------------------
// Weekly 8 vs 8 Games (Zone-Exclusive Registered Players)
// ---------------------------------------------------------------------------

export async function saveWeeklyGame(input: {
  id?: number;
  title: string;
  zone: string;
  matchDate: string;
  matchTime: string;
  venueId: number | null;
  teamAName: string;
  teamBName: string;
  teamAPlayerIds: number[];
  teamBPlayerIds: number[];
  status: "upcoming" | "completed";
  scoreA: number | null;
  scoreB: number | null;
  mvpPlayerId: number | null;
  events: MatchPlayerEvent[];
  notes?: string | null;
}): Promise<ActionResult> {
  try {
    const session = await requireAdmin();
    const zone = input.zone.trim() || "Mohammadpur";
    if (!canManageZone(session, zone)) {
      return { ok: false, error: `You can only manage ${session.zone} Zone.` };
    }

    const title = input.title.trim();
    if (!title || !input.matchDate) {
      return { ok: false, error: "Game title and date are required." };
    }

    const teamAIds = Array.from(
      new Set(input.teamAPlayerIds.filter((id) => Number.isInteger(id) && id > 0))
    );
    const teamBIds = Array.from(
      new Set(input.teamBPlayerIds.filter((id) => Number.isInteger(id) && id > 0))
    );

    if (teamAIds.length > 8 || teamBIds.length > 8) {
      return {
        ok: false,
        error: "Each team in a Weekly 8v8 game can have at most 8 players.",
      };
    }

    const overlap = teamAIds.filter((id) => teamBIds.includes(id));
    if (overlap.length > 0) {
      return {
        ok: false,
        error: "A player cannot be on both Team A and Team B in the same game.",
      };
    }

    const allDrafted = [...teamAIds, ...teamBIds];
    if (allDrafted.length > 0) {
      const rows = await db
        .select({ id: players.id, zone: players.zone })
        .from(players)
        .where(inArray(players.id, allDrafted));

      const invalidZone = rows.find(
        (r) => r.zone.toLowerCase() !== zone.toLowerCase()
      );
      if (rows.length !== allDrafted.length || invalidZone) {
        return {
          ok: false,
          error: `Only registered players from ${zone} Zone can play in this 8v8 game.`,
        };
      }
    }

    const isCompleted = input.status === "completed";
    const cleanEvents: MatchPlayerEvent[] = isCompleted
      ? input.events
          .filter((e) => allDrafted.includes(e.playerId))
          .map((e) => ({
            playerId: e.playerId,
            teamSide: (teamBIds.includes(e.playerId) ? "B" : "A") as "A" | "B",
            goals: Math.max(0, Number(e.goals) || 0),
            assists: Math.max(0, Number(e.assists) || 0),
            yellowCards: Math.max(0, Number(e.yellowCards) || 0),
            redCards: Math.max(0, Number(e.redCards) || 0),
          }))
          .filter(
            (e) =>
              e.goals > 0 ||
              e.assists > 0 ||
              e.yellowCards > 0 ||
              e.redCards > 0
          )
      : [];

    const payload = {
      title,
      zone,
      matchDate: input.matchDate,
      matchTime: input.matchTime.trim() || "9:00 PM",
      venueId: input.venueId || null,
      teamAName: input.teamAName.trim() || "Cobalt Blue 8",
      teamBName: input.teamBName.trim() || "Solar Gold 8",
      teamAPlayerIds: teamAIds,
      teamBPlayerIds: teamBIds,
      status: input.status,
      scoreA: isCompleted ? Math.max(0, Number(input.scoreA ?? 0)) : null,
      scoreB: isCompleted ? Math.max(0, Number(input.scoreB ?? 0)) : null,
      mvpPlayerId: isCompleted ? input.mvpPlayerId || null : null,
      events: cleanEvents,
      notes: input.notes?.trim() || null,
    };

    if (input.id) {
      await db
        .update(weeklyGames)
        .set(payload)
        .where(eq(weeklyGames.id, input.id));
    } else {
      await db.insert(weeklyGames).values(payload);
    }

    revalidateAll();
    return { ok: true };
  } catch (err) {
    console.error("saveWeeklyGame error:", err);
    return { ok: false, error: "Failed to save weekly 8v8 game." };
  }
}

export async function deleteWeeklyGame(id: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    await db.delete(weeklyGames).where(eq(weeklyGames.id, id));
    revalidateAll();
    return { ok: true };
  } catch (err) {
    console.error("deleteWeeklyGame error:", err);
    return { ok: false, error: "Failed to delete weekly 8v8 game." };
  }
}

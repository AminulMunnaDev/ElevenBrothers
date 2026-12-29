import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export type PlayerContact = {
  phone: string | null;
  guardianContact: string | null;
  nid: string | null;
};

export type PlayerSocialMedia = {
  facebook: string | null;
  instagram: string | null;
  youtube?: string | null;
};

export type PlayerLifetimeStats = {
  matches: number;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
};

export type PlayerSeasonStats = {
  season: string;
  competition: string;
  matches: number;
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
};

export type TeamStats = {
  matchesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
};

export type RivalZone = {
  zone: string;
  matchesPlayed: number;
  record: string;
};

export type MatchPlayerEvent = {
  playerId: number;
  teamSide: "A" | "B";
  goals: number;
  assists: number;
  yellowCards: number;
  redCards: number;
};

export const venues = pgTable("venues", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  address: text("address").notNull(),
  area: text("area").notNull(),
  zone: text("zone").notNull(),
  surface: text("surface").notNull(),
  capacity: text("capacity").notNull(),
  playDay: text("play_day").notNull(),
  playTime: text("play_time").notNull(),
  notes: text("notes").notNull(),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
});

export const fixtures = pgTable("fixtures", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(),
  time: text("time").notNull(),
  opponentZone: text("opponent_zone").notNull(),
  opponentName: text("opponent_name").notNull(),
  venueId: integer("venue_id").references(() => venues.id, {
    onDelete: "set null",
  }),
  status: text("status").notNull(),
  scoreFor: integer("score_for"),
  scoreAgainst: integer("score_against"),
  result: text("result"),
});

export const players = pgTable("players", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  nickname: text("nickname"),
  jerseyNumber: integer("jersey_number").notNull(),
  position: text("position").notNull(),
  positionShort: text("position_short").notNull(),
  positions: text("positions").array().notNull(),
  positionsShort: text("positions_short").array().notNull(),
  age: integer("age").notNull(),
  dateOfBirth: text("date_of_birth"),
  height: integer("height"),
  weight: integer("weight"),
  preferredFoot: text("preferred_foot").notNull(),
  zone: text("zone").notNull(),
  team: text("team").notNull(),
  status: text("status").notNull(),
  joinedDate: text("joined_date"),
  previousTeam: text("previous_team"),
  photo: text("photo"),
  coverPhoto: text("cover_photo"),
  contact: jsonb("contact").$type<PlayerContact>().notNull(),
  socialMedia: jsonb("social_media").$type<PlayerSocialMedia>().notNull(),
  fitnessRating: integer("fitness_rating"),
  trainingAttendance: integer("training_attendance"),
  disciplinaryNotes: text("disciplinary_notes"),
  awards: jsonb("awards").$type<string[]>().notNull().default([]),
  statsLifetime: jsonb("stats_lifetime").$type<PlayerLifetimeStats>().notNull(),
  statsBySeason: jsonb("stats_by_season")
    .$type<PlayerSeasonStats[]>()
    .notNull()
    .default([]),
});

export const gallery = pgTable("gallery", {
  id: serial("id").primaryKey(),
  imageSeed: text("image_seed").notNull(),
  caption: text("caption").notNull(),
  matchDate: text("match_date").notNull(),
  opponent: text("opponent"),
  venue: text("venue").notNull(),
});

export const teams = pgTable("teams", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  zone: text("zone").notNull(),
  club: text("club").notNull(),
  founded: integer("founded").notNull(),
  homeVenueId: integer("home_venue_id").references(() => venues.id, {
    onDelete: "set null",
  }),
  captainPlayerId: integer("captain_player_id").references(() => players.id, {
    onDelete: "set null",
  }),
  viceCaptainPlayerId: integer("vice_captain_player_id").references(
    () => players.id,
    {
      onDelete: "set null",
    }
  ),
  playSchedule: text("play_schedule").notNull(),
  stats: jsonb("stats").$type<TeamStats>().notNull(),
  rivalZones: jsonb("rival_zones").$type<RivalZone[]>().notNull(),
});

export const zoneModerators = pgTable("zone_moderators", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  identifier: text("identifier").notNull().unique(), // phone or email used to sign in
  zone: text("zone").notNull(),
  passwordHash: text("password_hash").notNull(),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const playerRegistrations = pgTable("player_registrations", {
  id: serial("id").primaryKey(),
  phone: text("phone").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  fullName: text("full_name").notNull(),
  nickname: text("nickname"),
  jerseyNumber: integer("jersey_number").notNull(),
  positionsShort: text("positions_short").array().notNull(),
  age: integer("age").notNull(),
  dateOfBirth: text("date_of_birth"),
  height: integer("height"),
  weight: integer("weight"),
  preferredFoot: text("preferred_foot").notNull().default("Right"),
  zone: text("zone").notNull().default("Mohammadpur"),
  previousTeam: text("previous_team"),
  photo: text("photo"),
  guardianContact: text("guardian_contact"),
  facebook: text("facebook"),
  instagram: text("instagram"),
  youtube: text("youtube"),
  bkashReference: text("bkash_reference").notNull(),
  bkashSenderPhone: text("bkash_sender_phone"),
  status: text("status").notNull().default("pending"), // "pending" | "approved" | "rejected"
  rejectionReason: text("rejection_reason"),
  approvedPlayerId: integer("approved_player_id").references(() => players.id, {
    onDelete: "set null",
  }),
  reviewedBy: text("reviewed_by"),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const joinRequests = pgTable("join_requests", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  preferredPosition: text("preferred_position").notNull(),
  message: text("message"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

// ---------------------------------------------------------------------------
// Tournaments (Registered Players Only · Multiple Teams · Pro Stats)
// ---------------------------------------------------------------------------

export const tournaments = pgTable("tournaments", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  zone: text("zone").notNull().default("Mohammadpur"),
  season: text("season").notNull().default("2026"),
  format: text("format").notNull().default("8v8"),
  status: text("status").notNull().default("active"), // "upcoming" | "active" | "completed"
  startDate: text("start_date").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const tournamentTeams = pgTable("tournament_teams", {
  id: serial("id").primaryKey(),
  tournamentId: integer("tournament_id")
    .notNull()
    .references(() => tournaments.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  color: text("color").notNull().default("#0047AB"),
  captainPlayerId: integer("captain_player_id").references(() => players.id, {
    onDelete: "set null",
  }),
  playerIds: integer("player_ids").array().notNull().default([]),
});

export const tournamentMatches = pgTable("tournament_matches", {
  id: serial("id").primaryKey(),
  tournamentId: integer("tournament_id")
    .notNull()
    .references(() => tournaments.id, { onDelete: "cascade" }),
  stage: text("stage").notNull().default("Group Stage"),
  matchDate: text("match_date").notNull(),
  matchTime: text("match_time").notNull().default("9:00 PM"),
  venueId: integer("venue_id").references(() => venues.id, {
    onDelete: "set null",
  }),
  teamAId: integer("team_a_id")
    .notNull()
    .references(() => tournamentTeams.id, { onDelete: "cascade" }),
  teamBId: integer("team_b_id")
    .notNull()
    .references(() => tournamentTeams.id, { onDelete: "cascade" }),
  status: text("status").notNull().default("upcoming"), // "upcoming" | "completed"
  scoreA: integer("score_a"),
  scoreB: integer("score_b"),
  mvpPlayerId: integer("mvp_player_id").references(() => players.id, {
    onDelete: "set null",
  }),
  events: jsonb("events").$type<MatchPlayerEvent[]>().notNull().default([]),
  statsSynced: boolean("stats_synced").notNull().default(false),
});

// ---------------------------------------------------------------------------
// Weekly 8 vs 8 Games (Zone-Exclusive Registered Players)
// ---------------------------------------------------------------------------

export const weeklyGames = pgTable("weekly_games", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  zone: text("zone").notNull().default("Mohammadpur"),
  matchDate: text("match_date").notNull(),
  matchTime: text("match_time").notNull().default("9:00 PM"),
  venueId: integer("venue_id").references(() => venues.id, {
    onDelete: "set null",
  }),
  teamAName: text("team_a_name").notNull().default("Cobalt Blue 8"),
  teamBName: text("team_b_name").notNull().default("Solar Gold 8"),
  teamAPlayerIds: integer("team_a_player_ids").array().notNull().default([]),
  teamBPlayerIds: integer("team_b_player_ids").array().notNull().default([]),
  status: text("status").notNull().default("upcoming"), // "upcoming" | "completed"
  scoreA: integer("score_a"),
  scoreB: integer("score_b"),
  mvpPlayerId: integer("mvp_player_id").references(() => players.id, {
    onDelete: "set null",
  }),
  events: jsonb("events").$type<MatchPlayerEvent[]>().notNull().default([]),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

import {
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
  playSchedule: text("play_schedule").notNull(),
  stats: jsonb("stats").$type<TeamStats>().notNull(),
  rivalZones: jsonb("rival_zones").$type<RivalZone[]>().notNull(),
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

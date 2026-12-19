# 11 Brothers FC — Backend Architecture

11 Brothers FC runs as a full-stack **Next.js 16 App Router** application backed by a local **PostgreSQL 18** database (`eleven_brothers`) via **Drizzle ORM** and `pg`. There is no separate microservice; server-side reads happen directly inside React Server Components, and mutations run through authenticated Server Actions and Route Handlers.

---

## 1. Database Connection & Configuration

- **Connection Pool (`db/index.ts`):** Uses `pg.Pool` wrapped by `drizzle-orm/node-postgres`. In development, the pool instance is cached on `globalThis` to prevent connection exhaustion across HMR reloads.
- **Drizzle Config (`drizzle.config.ts`):** Loads `.env.local` using `@next/env` (`loadEnvConfig`), pointing at `./db/schema.ts` with dialect `postgresql`.
- **Seeding (`db/seed.ts`):** Idempotent upsert script (`onConflictDoUpdate`) that imports initial JSON records from `data/*.json` in foreign-key order (`venues` → `fixtures`, `players`, `gallery`, `teams`) and resets PostgreSQL `serial` sequences via `setval`.

---

## 2. PostgreSQL Schema (`db/schema.ts`)

```mermaid
erDiagram
    VENUES ||--o{ FIXTURES : hosts
    VENUES ||--o{ TEAMS : home_venue

    VENUES {
        serial id PK
        text name
        text address
        text area
        text zone
        text surface
        text capacity
        text play_day
        text play_time
        text notes
        double latitude
        double longitude
    }

    FIXTURES {
        serial id PK
        text date
        text time
        text opponent_zone
        text opponent_name
        int venue_id FK
        text status
        int score_for
        int score_against
        text result
    }

    PLAYERS {
        serial id PK
        text full_name
        text nickname
        int jersey_number
        text position
        text position_short
        text[] positions
        text[] positions_short
        int age
        text date_of_birth
        int height
        int weight
        text preferred_foot
        text zone
        text team
        text status
        text joined_date
        text previous_team
        text photo
        text cover_photo
        jsonb contact
        jsonb social_media
        int fitness_rating
        int training_attendance
        text disciplinary_notes
        jsonb awards
        jsonb stats_lifetime
        jsonb stats_by_season
    }

    TEAMS {
        text id PK
        text name
        text zone
        text club
        int founded
        int home_venue_id FK
        text play_schedule
        jsonb stats
        jsonb rival_zones
    }

    GALLERY {
        serial id PK
        text image_seed
        text caption
        text match_date
        text opponent
        text venue
    }

    JOIN_REQUESTS {
        serial id PK
        text name
        text phone
        text preferred_position
        text message
        timestamptz created_at
    }
```

### Notable JSONB Shapes
- `players.contact`: `{ phone, guardianContact, nid }`
- `players.social_media`: `{ facebook, instagram, youtube }`
- `players.stats_lifetime`: `{ matches, goals, assists, yellowCards, redCards }`
- `players.stats_by_season`: `Array<{ season, competition, matches, goals, assists, yellowCards, redCards }>`
- `teams.stats`: `{ matchesPlayed, wins, draws, losses, goalsFor, goalsAgainst }`
- `teams.rival_zones`: `Array<{ zone, matchesPlayed, record }>`

---

## 3. Authentication & Security (`lib/admin-auth.ts`)

- **Password Check:** Compares SHA-256 digests of the submitted password and `process.env.ADMIN_PASSWORD` using `crypto.timingSafeEqual`.
- **Signed Sessions:** Sets an `HttpOnly`, `SameSite=Lax` cookie (`eleven_brothers_admin`, 7-day expiry, `secure` in production) containing `admin:<expiresAt>.<hmacSha256Sig>` signed with `ADMIN_SESSION_SECRET`.
- **Enforcement:**
  - `isAdminAuthenticated()` gates `/admin`, `/api/admin/upload`, and `/api/admin/geocode`.
  - `requireAdmin()` is called at the top of every mutating Server Action in `app/admin/actions.ts`.

---

## 4. Server Actions & Route Handlers

### Public Server Action (`app/join/actions.ts`)
- `submitJoinRequest(input)` — validates non-empty `name`, `phone`, and `preferredPosition`, inserts into `join_requests`, and returns `{ ok: true, id }`.

### Admin Server Actions (`app/admin/actions.ts`)
Every write action checks `requireAdmin()`, executes Drizzle queries, and calls `revalidatePath()` across `/admin`, `/`, `/players`, `/players/[id]`, `/fixtures`, `/venues`, `/squad`, and `/gallery`:
- **Auth:** `loginAdmin(password)`, `logoutAdmin()`
- **Players:** `savePlayer(input)` (create/update bio, photo, contact, socials, awards, lifetime & season stats), `quickBumpPlayerStat(id, field)` (`+1 matches/goals/assists`), `deletePlayer(id)`
- **Fixtures:** `saveFixture(input)` (auto-calculates `W`/`D`/`L` when `status === "completed"`), `deleteFixture(id)`
- **Venues:** `saveVenue(input)` (including map-pinned `latitude`/`longitude`), `deleteVenue(id)`
- **Teams:** `updateTeam(input)` (overall stats & rival zones)
- **Gallery:** `saveGalleryPhoto(input)`, `deleteGalleryPhoto(id)`
- **Join Requests:** `deleteJoinRequest(id)`

### Authenticated API Route Handlers
- `POST /api/admin/upload` (`app/api/admin/upload/route.ts`):
  - Requires admin cookie (`401` otherwise).
  - Validates MIME type (`JPG`, `PNG`, `WebP`, `AVIF`, `GIF`) and file size (`<= 5 MB`).
  - Saves uniquely named files into `public/uploads/players/` and returns `{ ok: true, url: "/uploads/players/..." }`.
- `GET /api/admin/geocode?q=...` (`app/api/admin/geocode/route.ts`):
  - Requires admin cookie (`401` otherwise).
  - Server-side proxy to OpenStreetMap Nominatim (`format=json&limit=5`) with a compliant `User-Agent` header so the Admin Map Picker can search places cleanly without CORS issues.

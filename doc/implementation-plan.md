# 11 Brothers FC — Implementation Plan & Roadmap

This document tracks the completed build phases and outlines recommended next phases for scaling the platform to production.

---

## Phase 1 — Database & Core Migration (Completed)
- [x] Provision local PostgreSQL 18 database (`eleven_brothers`) and environment configuration (`.env.local`, `.env.example`).
- [x] Define Drizzle ORM schema (`db/schema.ts`) for `venues`, `fixtures`, `players`, `gallery`, `teams`, and `join_requests`.
- [x] Create pooled DB singleton (`db/index.ts`) and idempotent JSON seed script (`db/seed.ts`).
- [x] Migrate all public pages from static `data/*.json` imports to dynamic Server Component PostgreSQL queries.
- [x] Connect `/join` form to PostgreSQL via Server Action (`app/join/actions.ts`).

## Phase 2 — Modern Sports UI & Interactive Experience (Completed)
- [x] Establish Tailwind v4 + shadcn/ui component primitives (`components/ui/*`).
- [x] Redesign entire public site & admin console with the 60-30-10 brand palette: **60% Cobalt Blue** (`#002366`/`#003580`/`#0047AB`), **30% Snow White** (`#F8FAFF`/`#EBF1FC`), and **10% Solar Gold** (`#F5B82E`/`#FFCF4D`).
- [x] Build lightweight pure-CSS + inline-SVG pitch-line stadium background (`StadiumBackground.tsx`) with `prefers-reduced-motion` support.
- [x] Integrate Lenis smooth scrolling (public only, yielding to nested scrollbars & middle-click autoscroll), GSAP (`ScrollTrigger` + `SplitText`), and Motion spring micro-interactions.
- [x] Build Aceternity-style `SpotlightCard`, 3D tilt player cards (`TiltPlayerCard`, `PlayerHeroCard3D`), infinite `ScoreMarquee`, and Recharts radar charts (`PlayerRadarChart`, `SquadZoneRadar`).
- [x] Build responsive navigation: Desktop top Navbar + `Ctrl+K` Quick Jump + Scroll-to-Top ring; Mobile-only floating bottom dock; contextual Breadcrumb + Prev/Next player switcher on `/players/[id]`.

## Phase 3 — Tactical War-Room Admin Console & Media/Maps (Completed)
- [x] Build HMAC-SHA256 `HttpOnly` cookie session auth (`lib/admin-auth.ts`) and guarded Server Actions (`app/admin/actions.ts`).
- [x] Design Cobalt Blue / Snow White / Solar Gold Admin Dashboard with collapsible left sidebar (`Squad`, `Matches`, `Venues`, `Analytics`, `Gallery`, `Inquiries`, `Settings`) and top profile menu.
- [x] Build accessible `LogoutConfirmDialog` (Esc + outside click + loading spinner) wired to both sidebar and top profile menu.
- [x] Add authenticated player portrait upload (`/api/admin/upload`) + `PlayerAvatar` + 3D player profile card.
- [x] Add player contact phone, emergency contact, and social links (Facebook, Instagram, YouTube) in Admin and public views.
- [x] Integrate free OpenStreetMap + Leaflet maps (`VenuesMap.tsx`) with visual click/drag pin picker + Nominatim search (`/api/admin/geocode`) in Admin, and split map + Haversine distance + Google Maps directions on `/venues`.

---

## Phase 4 — Production Readiness & Deployment (Recommended Next)
1. **Managed PostgreSQL & Hosting**
   - Deploy Next.js app to Vercel (or Railway / VPS) and migrate `eleven_brothers` to managed Postgres (Neon / Supabase / Railway).
   - Set strong production `DATABASE_URL`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET` environment variables.
2. **Cloud Image Storage**
   - Currently player portraits save to `public/uploads/players/` (ideal for local/VPS hosting). For serverless hosting (e.g. Vercel), swap `app/api/admin/upload/route.ts` to upload to **Cloudinary**, **Supabase Storage**, or **Cloudflare R2** so uploads persist across deployments.
   - Add real image upload support to the Gallery manager (replacing `picsum.photos` placeholder seeds).
3. **Automated Testing & CI**
   - Add Playwright E2E tests for core flows (`/players` filtering & sorting, `/venues` map selection, `/join` submission, `/admin` login → CRUD → logout dialog).
   - Add Vitest unit tests for `lib/admin-auth.ts` and server action validation.

## Phase 5 — Club Growth Features (Future Roadmap)
- **Match Lineup & Scorer Logging:** Link individual player goals/assists/cards directly to a fixture record so completing a match automatically increments player lifetime & season stats and team W-D-L totals!
- **Multi-Zone Support:** Expand beyond `Mohammadpur Main Squad` to support multiple club zones/teams with per-zone rosters and leaderboards.
- **Optional Road-Route Overlay:** Add an on-demand server-side route polyline using a free Geoapify or OpenRouteService key on `/venues` while keeping Haversine for instant list sorting.
- **Role-Based Admin Accounts:** Move from single shared `ADMIN_PASSWORD` to a `users` table with hashed passwords (Argon2/bcrypt) and Captain / Media Manager roles.

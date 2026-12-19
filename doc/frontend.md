# 11 Brothers FC — Frontend Architecture

This document covers the UI architecture, visual design system, component structure, animation choreography, and accessibility conventions.

---

## 1. Visual Design System

The app deliberately separates **two distinct themes**:

### A. Public Site — Stadium-Night Club Theme
Built on the official **11 Brothers FC** brand tokens in `app/globals.css`:

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--brand-navy-dark` | `#071433` | Primary background canvas & map base |
| `--brand-navy` | `#0a1f5c` | Glass surfaces, cards, table headers |
| `--brand-blue` | `#1e4fd8` | Stadium spotlight accents, position badges, charts |
| `--brand-blue-light` | `#4d7fff` | Secondary highlights, assists, links, pitch lines |
| `--brand-gold` | `#f5a623` | Primary CTAs, active pills, jersey numbers, goals |
| `--brand-gold-light` | `#ffc94d` | Hover states & bright highlights |
| `--brand-gold-dark` | `#c97f0e` | Draw badges, GK tags |

- **Typography:** `Oswald` (`--font-oswald` / `font-heading`) for uppercase athletic display headers, `Geist` (`--font-geist-sans`) for body copy, `Geist Mono` (`--font-geist-mono`) for tabular/code readouts.
- **Lightweight Pure CSS + Inline SVG Background (`app/components/StadiumBackground.tsx`):**
  - Fixed (`position: fixed`), non-interactive (`pointer-events: none`), zero videos, zero WebGL/canvas loops.
  - Inline SVG pitch-line geometry (center circle, halfway line, penalty boxes & arcs, corner arcs) + GPU-only (`transform`, `opacity`) stadium floodlight pulse and soft gradient sweep.
  - Hidden on `/admin`.

### B. Admin Dashboard — Tactical Slate / War-Room Theme
Designed to feel noticeably sharper, quieter, and higher-density for daily club operations:
- **Canvas:** Deep charcoal `#0B0F17` (no public background animations or spotlight glows).
- **Panels:** `#111622` / `#0D121C` cards with crisp `1px` `border-slate-800/90` borders.
- **Status Accents:** Muted emerald (`emerald-400/500`) for live/active status and amber (`amber-400/500`) for pending/upcoming items.
- **Layout:** Standalone viewport (public `Navbar` & `TacticalDock` hidden on `/admin`) with a collapsible desktop left sidebar, mobile slide-over drawer, top command header with profile menu, compact KPI strip, and accessible `LogoutConfirmDialog`.

---

## 2. Routing & Component Structure

### Server Components (Direct PostgreSQL Reads)
All public data routes use `export const dynamic = "force-dynamic"` so edits from `/admin` appear immediately without rebuilding:
- `app/page.tsx` — Home Hub (Hero + SVG Tactical Crest, Live-Score Marquee, Bento Grid, Top 4 Impact Players).
- `app/squad/page.tsx` — Squad Overview, KPI cards, Zone Win-Rate Radar, Rival Zone Head-to-Head.
- `app/players/page.tsx` — Fetches all players ordered by jersey `#`, passes to `PlayerTable`.
- `app/players/[id]/page.tsx` — Player Dossier (Breadcrumb + Prev/Next switcher, 3D Card, Bio, Contact & Socials, Radar Chart, Lifetime & Season Stats).
- `app/fixtures/page.tsx` — Marquee, Upcoming Matches, Recent Results.
- `app/gallery/page.tsx` — Matchday photo feed passed to `GalleryGrid`.
- `app/venues/page.tsx` — Grounds fetched from Postgres and passed to `VenuesShowcase`.
- `app/join/page.tsx` — Contact cards + `JoinForm`.
- `app/admin/page.tsx` — Checks `isAdminAuthenticated()`; renders `AdminLogin` or `AdminDashboard`.

### Reusable UI & Interactive Client Components
| Component | Path | Purpose |
| :--- | :--- | :--- |
| shadcn/ui Primitives | `components/ui/{button,badge,card,input,textarea}.tsx` | Consistent CVA + Tailwind v4 UI controls |
| Smooth Scroll & Motion | `app/components/AppProviders.tsx` | Lenis smooth scrolling (public only) + GSAP ScrollTrigger sync + `<MotionConfig reducedMotion="user">` |
| Navigation | `app/components/Navbar.tsx`, `app/components/TacticalDock.tsx` | Desktop top navbar + `⌘K` Quick Jump palette + desktop Scroll-to-Top ring + mobile-only bottom dock |
| Pure CSS/SVG Pitch BG | `app/components/StadiumBackground.tsx` | Fixed GPU-accelerated stadium floodlights & SVG pitch geometry |
| Kinetic Typography | `app/components/KineticText.tsx`, `app/components/ScrollReveal.tsx` | GSAP `SplitText` + `ScrollTrigger` wrapped in `gsap.matchMedia()` |
| Spotlight & 3D Cards | `app/components/SpotlightCard.tsx`, `app/components/TiltPlayerCard.tsx`, `app/components/PlayerHeroCard3D.tsx` | Mouse-tracking spotlight borders & spring-based 3D perspective player cards |
| Live-Score Marquee | `app/components/ScoreMarquee.tsx` | CSS-animated infinite ticker pausing on hover |
| Charts | `app/components/PlayerRadarChart.tsx`, `app/components/SquadZoneRadar.tsx` | Interactive Recharts Radar charts with custom dark tooltips |
| Interactive Maps | `app/components/VenuesMap.tsx`, `app/components/VenuesMapWrapper.tsx` | Dynamically loaded (`ssr: false`) Leaflet + OpenStreetMap / CARTO Dark Matter map with Showcase & Draggable Picker modes |
| Roster Table | `app/players/PlayerTable.tsx` | Single `table-fixed` + `<colgroup>` + sticky header virtualized TanStack Table with search, multi-position filters, sorting, and Table/3D Cards toggle |
| Avatar | `app/components/PlayerAvatar.tsx` | Displays uploaded player portrait (`next/image` `unoptimized`) with `#jerseyNumber` fallback |

---

## 3. Scroll Architecture & Motion Accessibility

- **Scroll Root Hygiene:** `html` uses `height: auto` and `body` uses `overflow-x: clip` (never `overflow-x: hidden`) so `window` remains the sole scroll container.
- **Lenis Rules:**
  - Disabled entirely on `/admin` for native table/form/autoscroll behavior.
  - Yields automatically to inner scrollable containers (`data-lenis-prevent`, `<textarea>`, `<select>`, and `overflow-y-auto` containers like `PlayerTable`).
  - Pauses on middle-mouse-button (`button === 1`) clicks so Windows autoscroll works natively.
- **Reduced Motion (`prefers-reduced-motion: reduce`):**
  - Disables Lenis smooth wheel.
  - Disables GSAP `SplitText` and `ScrollTrigger` animations via `gsap.matchMedia()`.
  - Respected globally by Motion via `<MotionConfig reducedMotion="user">` and `useReducedMotion()`.
  - Disables Recharts animations, 3D card tilt transforms, marquee scrolling, and CSS background floodlight pulses.

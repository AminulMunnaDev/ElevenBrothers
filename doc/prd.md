# 11 Brothers FC — Product Requirements Document (PRD)

## 1. Product Overview
**Product Name:** 11 Brothers FC Official Web Platform & Tactical Admin Console  
**Club / Zone:** 11 Brothers FC — Mohammadpur Zone, Dhaka (Founded 2024)  
**Purpose:** Serve as the official digital home for 11 Brothers FC where players, supporters, and visiting squads can track weekly Thursday fixtures, explore the 50-player roster with rich visual analytics, locate home turf grounds on an interactive map, and apply to join — paired with a secure backend console for club captains/admins to manage all data without touching code.

---

## 2. Target Users & Personas

1. **Club Players & Teammates**
   - Want to check upcoming Thursday kickoff times/venues, compare goals/assists, view their personal 3D player profile & radar chart, and contact teammates directly.
2. **Prospective Players / Recruits**
   - Want to learn about club identity, see where and when matches happen, find how far the grounds are from their location, and submit a quick inquiry to join.
3. **Visiting / Rival Zone Squads (Mirpur, Uttara, Demra, Jatrabari, Outside Dhaka)**
   - Want to see fixture schedules, recent results, head-to-head zone records, and get Google Maps turn-by-turn directions to Mohammadpur Go 7 grounds.
4. **Club Admin / Captain**
   - Needs a fast, uncluttered War-Room dashboard to add players with portraits & social links, bump match stats after Thursday games, record final scores, pin new turfs visually on a map, and review incoming join requests.

---

## 3. Core Functional Requirements

| Module | Requirement | Status |
| :--- | :--- | :--- |
| **Home Hub (`/`)** | Club hero with crest & telemetry, infinite live-score marquee, club bento overview (metrics, next matchday, story, home turf), and Top 4 Impact Players in 3D tilt cards. | Implemented |
| **Squad Overview (`/squad`)** | Season W-D-L record, win rate, goal difference, interactive Recharts Win-Rate Radar, and head-to-head zone scoreboard. | Implemented |
| **Squad Roster (`/players`)** | Search by name/nickname/jersey `#`/phone, multi-select position filter pills, sortable virtualized table with aligned headers, contact numbers (`tel:`), player portraits, and Table / 3D Cards toggle. | Implemented |
| **Player Dossier (`/players/[id]`)** | Interactive 3D portrait card, full bio & physical stats, Call & WhatsApp buttons, Facebook/Instagram/YouTube social links, honors/awards, 6-axis Recharts radar chart, lifetime & season-by-season stats, and Prev/Next player switcher. | Implemented |
| **Fixtures & Results (`/fixtures`)** | Live-score marquee, upcoming match cards with date/time/venue, completed results board with color-coded `W`/`D`/`L` badges. | Implemented |
| **Venues & Map (`/venues`)** | Split layout with clickable turf cards + sticky free OpenStreetMap/Leaflet map (Dark/Street toggle), GPS Haversine distance calculator ("Nearest Turf"), and Google Maps turn-by-turn directions. | Implemented |
| **Gallery (`/gallery`)** | Responsive matchday photo grid with interactive Motion spring lightbox and prev/next navigation. | Implemented |
| **Join the Club (`/join`)** | Club contact cards + inquiry form that persists to PostgreSQL `join_requests` and provides a pre-filled WhatsApp follow-up link. | Implemented |
| **Admin War-Room (`/admin`)** | Password-protected HMAC cookie auth, collapsible left sidebar (`Squad`, `Matches`, `Venues`, `Analytics`, `Gallery`, `Inquiries`, `Settings`), full CRUD for all 6 tables, player portrait upload, visual map pin picker + place search, quick stat bumps, and accessible Logout Confirmation Dialog. | Implemented |

---

## 4. Non-Functional Requirements

- **Performance:** Lightweight public background using pure CSS + inline SVG (zero video, canvas, or Three.js loops); GPU-only (`transform`, `opacity`) background animations; virtualized player table for smooth scrolling even with hundreds of rows.
- **Accessibility:** Full `prefers-reduced-motion` support across CSS animations, Lenis smooth scroll, GSAP `SplitText`/`ScrollTrigger`, Motion springs, 3D card tilts, and Recharts; keyboard-accessible Quick-Jump palette (`Ctrl+K`) and Logout dialog (`Esc` + outside click + ARIA dialog attributes).
- **Visual Consistency:**
  - Public site preserves exact club brand identity: Navy (`#071433`, `#0a1f5c`), Royal Blue (`#1e4fd8`, `#4d7fff`), Gold (`#f5a623`, `#ffc94d`, `#c97f0e`).
  - Admin dashboard uses a distinct, high-contrast Tactical Slate / War-Room palette (`#0B0F17`, `#111622`, `1px` crisp borders, emerald/amber statuses).
- **Security:** `HttpOnly` signed cookies, timing-safe password check, server-side `requireAdmin()` enforcement on every mutation and upload endpoint, strict MIME/size checks on uploaded images.
- **Zero Paid Map APIs:** Uses free OpenStreetMap / CARTO tiles, Nominatim geocoding, client-side Haversine distance, and free Google Maps deep-link directions.

---

## 5. Success Metrics
- All public & admin pages render dynamically from PostgreSQL with `0` build/lint errors.
- Admins can add a new player (with portrait, contact, and socials) or record a match score in under 30 seconds and see it live immediately.
- Visitors can locate a turf on the map and launch Google Maps directions in 2 clicks.

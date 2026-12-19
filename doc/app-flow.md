# 11 Brothers FC — Application Flow

This document maps all user journeys, navigation paths, and end-to-end data flows across the public club website and the Admin War-Room Dashboard.

---

## 1. High-Level Site Architecture

```mermaid
flowchart TD
    Home["/ (Home Hub)"]
    Squad["/squad (Squad Overview & Zone Radar)"]
    Players["/players (50-Player Roster: Table / 3D Cards)"]
    PlayerDetail["/players/[id] (3D Card, Bio, Socials & Radar)"]
    Fixtures["/fixtures (Live Ticker, Upcoming & Results)"]
    Gallery["/gallery (Photo Grid & Spring Lightbox)"]
    Venues["/venues (Split Map + Distance + Directions)"]
    Join["/join (Inquiry Form -> Postgres + WhatsApp)"]
    AdminLogin["/admin (Session Gate)"]
    AdminDash["/admin (Tactical War-Room Dashboard)"]

    Home --> Squad
    Home --> Players
    Home --> Fixtures
    Home --> Gallery
    Home --> Venues
    Home --> Join
    Home --> AdminLogin

    Players --> PlayerDetail
    PlayerDetail -->|"Prev / Next Jersey Switcher"| PlayerDetail
    PlayerDetail -->|"Breadcrumb"| Players

    AdminLogin -->|"Valid Password (HMAC Cookie)"| AdminDash
    AdminDash -->|"Logout Confirmation Dialog"| AdminLogin
```

---

## 2. Public User Flows

### A. Club Discovery & Matchday Flow
1. Visitor lands on `/` (Home):
   - Sees the stadium-night hero with club crest, live win-rate & squad size telemetry, and CTAs (`See Fixtures`, `Our Story`).
   - Infinite **Live-Score Marquee** displays latest results (`FT · W/D/L`) and upcoming Thursday matches directly from PostgreSQL.
   - Scrolls through the **Club Command Center Bento Grid** (Club metrics, Next Matchday card, Our Story, Home Turf highlight) and **Top 4 Impact Players** in 3D tilt cards.
2. Navigation:
   - **Desktop (`>= 768px`):** Sticky top navbar with Motion active pill, `Ctrl+K` / `⌘K` Quick-Jump Command Palette, `Admin` button, and `Join the Club` CTA. A circular Scroll-to-Top progress button fades into the bottom-right when scrolling.
   - **Mobile (`< 768px`):** Minimal top bar + thumb-friendly floating bottom dock (`Home`, `Squad`, `Players`, `Fixtures`, `Gallery`, `Venues`, `⌘K`, Scroll-to-Top).

### B. Player Discovery & Scouting Flow
1. User opens `/players`:
   - Can search by **name, nickname, jersey `#`, or phone number**.
   - Can multi-select position filters (`GK`, `CB`, `LB`, `RB`, `DM`, `CM`, `AM`, `LW`, `RW`, `CF`).
   - Can toggle between **Virtualized Sortable Table** and **3D Tilt Player Cards**.
2. Clicking any player opens `/players/[id]`:
   - Displays the interactive **3D Holographic Player Portrait Card**, full bio & physical stats, contact links (`tel:` & WhatsApp), social links (**Facebook**, **Instagram**, **YouTube**), honors/awards, **6-axis Recharts Radar Chart**, lifetime totals, and season-by-season table.
   - Users can cycle directly between teammates using the **Previous / Next (`#`)** scouting switcher or return via the `Squad / #Name` breadcrumb.

### C. Venue & Directions Flow
1. User opens `/venues`:
   - Sees a split layout: clickable **Turf Cards** on the left and a **sticky interactive OpenStreetMap/Leaflet map** on the right (map on top on mobile).
   - Clicking **Show Distance from Me** requests browser GPS, drops a blue **Your Location** dot on the map, computes straight-line distance (Haversine) for every ground, and highlights the **Nearest Turf**.
   - Clicking any card or map pin flies to that turf and opens a popup with direct **Google Directions** (live Dhaka traffic turn-by-turn) and **OpenStreetMap** links.

### D. Join the Club Flow
1. Prospective player opens `/join` and fills in **Name**, **Phone**, **Preferred Position**, and optional **Message**.
2. Submitting invokes the `submitJoinRequest` Server Action:
   - Validates input on the server and inserts a row into `join_requests` in PostgreSQL.
   - Shows an inline confirmation banner with a pre-filled **Open in WhatsApp** button.
3. The inquiry immediately appears in `/admin` under **Inquiries**.

---

## 3. Admin Management Flows (`/admin`)

```mermaid
sequenceDiagram
    participant Admin as Club Admin
    participant UI as /admin War Room
    participant Auth as lib/admin-auth.ts
    participant Action as Server Actions / API
    participant DB as PostgreSQL 18

    Admin->>UI: Enter admin password
    UI->>Action: loginAdmin(password)
    Action->>Auth: verifyAdminPassword + createAdminSession (HttpOnly HMAC cookie)
    Auth-->>UI: Authenticated session
    UI->>DB: Load players, fixtures, venues, teams, gallery, join_requests
    Admin->>UI: Edit player / upload photo / pin turf / record score
    UI->>Action: POST /api/admin/upload or Server Action
    Action->>Auth: requireAdmin()
    Action->>DB: INSERT / UPDATE / DELETE
    Action->>UI: revalidatePath() across public + admin routes
    Admin->>UI: Click Log Out (sidebar or top profile menu)
    UI->>UI: Open Logout Confirmation Dialog (Esc / outside click supported)
    Admin->>UI: Confirm Log Out (spinner state)
    UI->>Action: logoutAdmin() -> clearAdminSession()
```

### Key Admin Workflows
1. **Add / Edit Player:** Upload portrait via `/api/admin/upload` (or paste URL) → enter bio, positions, contact & emergency phone, Facebook/Instagram/YouTube URLs, awards, lifetime stats, and season rows → save to PostgreSQL → public `/players` and `/players/[id]` update immediately.
2. **Quick Stat Bump:** Click `+1 MP`, `+1 G`, or `+1 A` directly from the compact admin squad table after a Thursday match.
3. **Schedule Match / Record Score:** Create an `upcoming` fixture linked to a venue, or flip an existing fixture to `completed` and enter the final score (`W`/`D`/`L` computed automatically).
4. **Add / Pin Turf Location:** Search a place via `/api/admin/geocode`, click **My Location**, or click/drag the gold pin directly on the street map (no manual lat/lng typing) → save turf.
5. **Update Squad Analytics & Gallery:** Edit overall season totals, rival zone head-to-head records, and matchday gallery captions.
6. **Review Join Inquiries:** Inspect new `/join` requests, open a one-click WhatsApp reply, or archive/delete handled inquiries.
7. **Safe Sign Out:** Triggered from sidebar or top profile dropdown → opens accessible **Logout Confirmation Dialog** with Cancel and destructive red Log Out (loading spinner).

# 11 Brothers FC — Tech Stack

Exact technologies, library versions, tooling, and local setup commands powering this repository.

---

## 1. Core Framework & Runtime

| Technology | Version | Role |
| :--- | :--- | :--- |
| **Next.js (App Router + Turbopack)** | `16.3.2` | Full-stack React framework (Server Components, Server Actions, Route Handlers) |
| **React & React DOM** | `19.2.8` | UI runtime with Server Actions & `useTransition` |
| **TypeScript** | `^5` | End-to-end static type safety across DB schema, actions, and components |
| **Tailwind CSS** | `^4` (`@tailwindcss/postcss`) | Utility-first styling with CSS `@theme inline` tokens |

---

## 2. Database & Backend

| Technology | Version | Role |
| :--- | :--- | :--- |
| **PostgreSQL** | `18.4` (local) | Primary relational database (`eleven_brothers`) with `jsonb`, arrays, and foreign keys |
| **Drizzle ORM** | `^0.45.4` | Type-safe SQL schema, query builder, and upserts |
| **Drizzle Kit** | `^0.31.11` | Schema push (`db:push`) and visual DB browser (`db:studio`) |
| **`pg` + `@types/pg`** | `^8.23.1` | Node.js PostgreSQL connection pool driver |
| **`tsx`** | `^4.23.16` | TypeScript runner for seeding (`db/seed.ts`) |
| **Node `crypto`** | Built-in | HMAC-SHA256 signed `HttpOnly` admin sessions & `timingSafeEqual` verification |

---

## 3. UI, Motion, Data Visualization & Maps

| Technology | Version | Role |
| :--- | :--- | :--- |
| **shadcn/ui Pattern** | Custom (`components/ui/*`) | Composable primitives (`Button`, `Badge`, `Card`, `Input`, `Textarea`) using `class-variance-authority` (`^0.7.1`), `clsx` (`^2.1.1`), `tailwind-merge` (`^3.7.3`) |
| **Lucide React** | `^1.94.0` | Crisp icon library across public UI and Admin War-Room sidebar |
| **Motion (Framer Motion)** | `^15.0.3` | Spring UI micro-interactions, `layoutId` tab pills, 3D perspective card tilt, lightbox & dialog transitions |
| **GSAP** | `^3.15.1` | `ScrollTrigger` + `SplitText` kinetic typography and scroll choreography (`gsap.matchMedia()` for reduced motion) |
| **Lenis** | `^1.3.32` | Smooth wheel scrolling on public site (disabled on `/admin` and nested scrollables) |
| **Recharts** | `^3.11.3` | Interactive 6-axis Player Stats Radar & Squad Zone Win-Rate Radar charts |
| **TanStack Table + Virtual** | `^8.21.3` / `^3.14.10` | High-performance sortable, filterable, virtualized 50+ player roster table |
| **Leaflet + OpenStreetMap / CARTO** | `^1.9.4` | 100% free interactive turf showcase map, draggable admin pin picker, and Nominatim place search |
| **Pure CSS + Inline SVG** | Built-in | GPU-accelerated (`transform`, `opacity`) stadium floodlight pulse and tactical pitch-line background |

*(Note: `three`, `@react-three/fiber`, and `@react-three/drei` remain installed in `package.json` if a dedicated 3D showcase is added later, while the active public hero and background use pure CSS/SVG for maximum frame-rate performance.)*

---

## 4. Environment Variables (`.env.local`)

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/eleven_brothers"
ADMIN_PASSWORD="your-admin-password"
ADMIN_SESSION_SECRET="replace-with-a-long-random-secret"
```

---

## 5. NPM Scripts & Local Setup

```bash
# Install dependencies
npm install

# Push Drizzle schema to PostgreSQL
npm run db:push

# Seed initial data from data/*.json (safe/idempotent to re-run)
npm run db:seed

# Start development server
npm run dev

# Open visual PostgreSQL table browser (Drizzle Studio)
npm run db:studio

# Lint & production build verification
npm run lint
npm run build
```

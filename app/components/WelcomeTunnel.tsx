"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Calendar,
  MapPin,
  Shield,
  Shirt,
  Trophy,
  UserPlus,
  Users,
} from "lucide-react";

type ZoneCard = {
  id: "mohammadpur" | "uttara" | "mirpur" | "demra";
  number: string;
  name: string;
  region: string;
  colorsLabel: string;
  primary: string;
  secondary: string;
  glowRgba: string;
  active: boolean;
  href?: string;
  schedule: string;
  surfaceClass: string;
  titleClass: string;
  mutedClass: string;
  dividerClass: string;
  badgeStyle: React.CSSProperties;
  ctaStyle?: React.CSSProperties;
};

const ZONES: ZoneCard[] = [
  {
    id: "mohammadpur",
    number: "01",
    name: "Mohammadpur",
    region: "Founding Zone · Go 7 Turf",
    colorsLabel: "Snow White & Yellow",
    primary: "#F5B82E",
    secondary: "#F8FAFF",
    glowRgba: "rgba(245, 184, 46, 0.22)",
    active: true,
    href: "/mohammadpur",
    schedule: "Thu · 9:00 PM",
    surfaceClass:
      "border-2 border-[#F5B82E] bg-[#F8FAFF] text-[#001B52] shadow-[0_24px_60px_rgba(0,0,0,0.5)]",
    titleClass: "text-[#001B52]",
    mutedClass: "text-[#3A568C]",
    dividerClass: "border-[#D2E0F7]",
    badgeStyle: { backgroundColor: "#F5B82E", color: "#001B52" },
    ctaStyle: { backgroundColor: "#002366", color: "#F5B82E" },
  },
  {
    id: "uttara",
    number: "02",
    name: "Uttara",
    region: "North Dhaka · Sector 7 & 11",
    colorsLabel: "Purple & Black",
    primary: "#8B5CF6",
    secondary: "#12121A",
    glowRgba: "rgba(139, 92, 246, 0.24)",
    active: false,
    schedule: "Launching Soon",
    surfaceClass:
      "border border-[#8B5CF6]/55 bg-[#111119] text-white shadow-[0_20px_50px_rgba(0,0,0,0.55)]",
    titleClass: "text-white",
    mutedClass: "text-[#C4B5FD]/75",
    dividerClass: "border-[#8B5CF6]/20",
    badgeStyle: {
      backgroundColor: "rgba(139, 92, 246, 0.2)",
      color: "#DDD6FE",
      border: "1px solid rgba(139, 92, 246, 0.45)",
    },
  },
  {
    id: "mirpur",
    number: "03",
    name: "Mirpur",
    region: "West Dhaka · Mirpur 10 & 12",
    colorsLabel: "Red & Black",
    primary: "#EF4444",
    secondary: "#161113",
    glowRgba: "rgba(239, 68, 68, 0.22)",
    active: false,
    schedule: "Launching Soon",
    surfaceClass:
      "border border-[#EF4444]/55 bg-[#141012] text-white shadow-[0_20px_50px_rgba(0,0,0,0.55)]",
    titleClass: "text-white",
    mutedClass: "text-[#FCA5A5]/75",
    dividerClass: "border-[#EF4444]/20",
    badgeStyle: {
      backgroundColor: "rgba(239, 68, 68, 0.2)",
      color: "#FECACA",
      border: "1px solid rgba(239, 68, 68, 0.45)",
    },
  },
  {
    id: "demra",
    number: "04",
    name: "Demra",
    region: "East Dhaka · Staff Quarter",
    colorsLabel: "Orange & White",
    primary: "#F97316",
    secondary: "#FFFFFF",
    glowRgba: "rgba(249, 115, 22, 0.22)",
    active: false,
    schedule: "Launching Soon",
    surfaceClass:
      "border border-[#F97316]/80 bg-[#FFFFFF] text-[#1C1917] shadow-[0_20px_50px_rgba(0,0,0,0.45)]",
    titleClass: "text-[#1C1917]",
    mutedClass: "text-[#7C2D12]/75",
    dividerClass: "border-[#FED7AA]",
    badgeStyle: {
      backgroundColor: "#FFF7ED",
      color: "#EA580C",
      border: "1px solid rgba(249, 115, 22, 0.45)",
    },
  },
];

export default function WelcomeTunnel({
  mpPlayersCount,
  mpVenuesCount,
  tournamentsCount,
}: {
  mpPlayersCount: number;
  mpVenuesCount: number;
  tournamentsCount: number;
}) {
  const router = useRouter();
  const [hoveredId, setHoveredId] = useState<ZoneCard["id"]>("mohammadpur");
  const [entering, setEntering] = useState(false);

  const activeZone = ZONES.find((z) => z.id === hoveredId) ?? ZONES[0];

  function handleEnterMohammadpur() {
    if (entering) return;
    setEntering(true);
    setTimeout(() => {
      router.push("/mohammadpur");
    }, 950);
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#07090F] px-4 py-5 text-white sm:px-6 lg:px-8">
      {/* Dynamic Stadium Floodlight Wash (shifts smoothly to hovered zone's color) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 transition-all duration-700"
        style={{
          background: `radial-gradient(ellipse 75% 55% at 50% 10%, ${activeZone.glowRgba}, transparent 68%)`,
        }}
      />

      {/* Crisp Subtle Pitch Halfway Line & Center Circle Geometry */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none fixed inset-0 h-full w-full opacity-[0.06]"
        fill="none"
      >
        <g stroke="#FFFFFF" strokeWidth="1.25">
          <rect x="70" y="50" width="1300" height="800" rx="4" />
          <line x1="720" y1="50" x2="720" y2="850" />
          <circle cx="720" cy="450" r="135" />
          <circle cx="720" cy="450" r="4" fill="#FFFFFF" />
          <rect x="70" y="250" width="180" height="400" />
          <rect x="1190" y="250" width="180" height="400" />
        </g>
      </svg>

      {/* Top Frosted Glass Brand Bar */}
      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/[0.05] px-4 py-2.5 shadow-[0_14px_40px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-2xl sm:px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/25 bg-white p-1 shadow">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="11 Brothers FC crest"
              className="h-6 w-6 object-contain"
            />
          </div>
          <div>
            <p className="font-heading text-base font-bold leading-none tracking-wider text-white">
              11 BROTHERS FC
            </p>
            <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.22em] text-white/55">
              Dhaka Regional Club
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin"
            title="Admin & Moderator Console"
            aria-label="Admin Dashboard"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/18 bg-white/[0.08] text-white/85 backdrop-blur-md transition hover:border-[#F5B82E] hover:text-[#F5B82E]"
          >
            <Shield className="h-4 w-4" />
          </Link>
          <Link
            href="/account"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5B82E] px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-[#001B52] shadow transition hover:bg-[#FFCF4D]"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Player Portal</span>
          </Link>
        </div>
      </header>

      {/* Main Matchday Tunnel Section */}
      <section className="relative z-20 mx-auto my-8 w-full max-w-6xl">
        {/* Editorial Title */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-white/85 backdrop-blur-md">
            <span
              className="h-2 w-2 rounded-full transition-colors duration-300"
              style={{ backgroundColor: activeZone.primary }}
            />
            4 Dhaka Zones &middot; Est. 2024
          </div>

          <h1 className="mt-4 font-heading text-4xl font-bold uppercase leading-[0.98] tracking-wide text-white sm:text-6xl">
            Step Onto{" "}
            <span
              className="transition-colors duration-300"
              style={{ color: activeZone.primary }}
            >
              The Pitch
            </span>
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-white/65 sm:text-base">
            Select your Dhaka zone locker room below. Enter{" "}
            <strong className="text-[#F5B82E]">Mohammadpur</strong> for live
            squad rosters, multi-team tournaments, and weekly 8v8 matchdays.
          </p>
        </div>

        {/* 4 Editorial Jersey-Locker Zone Cards */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ZONES.map((zone) => {
            const isHovered = hoveredId === zone.id;

            return (
              <motion.div
                key={zone.id}
                onMouseEnter={() => setHoveredId(zone.id)}
                whileHover={{ y: -6 }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
                onClick={zone.active ? handleEnterMohammadpur : undefined}
                role={zone.active ? "button" : undefined}
                tabIndex={zone.active ? 0 : undefined}
                onKeyDown={
                  zone.active
                    ? (e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleEnterMohammadpur();
                        }
                      }
                    : undefined
                }
                className={`group relative flex min-h-[360px] flex-col justify-between overflow-hidden rounded-3xl transition-shadow duration-300 ${
                  zone.surfaceClass
                } ${zone.active ? "cursor-pointer" : "opacity-92"}`}
              >
                {/* Signature Diagonal Kit Stripe Accent */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-10 h-32 w-48 rotate-45 opacity-95"
                  style={{ backgroundColor: zone.primary }}
                />

                {/* Oversized Kit Number Watermark */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-6 -right-3 select-none font-heading text-[7.5rem] font-bold leading-none opacity-[0.07]"
                >
                  {zone.number}
                </span>

                {/* Top Content */}
                <div className="relative z-10 p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded-full px-2.5 py-0.5 font-heading text-[10px] font-bold uppercase tracking-widest"
                      style={zone.badgeStyle}
                    >
                      {zone.active ? "● Live Zone" : "Coming Soon"}
                    </span>
                    <span className="font-heading text-xs font-bold tracking-widest opacity-55">
                      #{zone.number}
                    </span>
                  </div>

                  {/* Kit Preview Visual Area */}
                  <div className="mt-5 flex h-36 items-center justify-center">
                    {zone.active ? (
                      <div className="relative flex items-center justify-center gap-1">
                        {/* Real Mohammadpur Home & Away Jerseys */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/jersey/mohammadpur/bluejersey.png"
                          alt="Mohammadpur Home Kit"
                          className="h-32 w-auto object-contain drop-shadow-md transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105"
                        />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/jersey/mohammadpur/yellojersey.png"
                          alt="Mohammadpur Away Kit"
                          className="-ml-4 h-32 w-auto object-contain drop-shadow-md transition-transform duration-300 group-hover:rotate-3 group-hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div
                        className="relative flex h-24 w-24 items-center justify-center rounded-2xl border-2 transition-transform duration-300"
                        style={{
                          borderColor: `${zone.primary}80`,
                          backgroundColor: `${zone.primary}18`,
                          transform: isHovered ? "scale(1.06)" : "scale(1)",
                        }}
                      >
                        <Shirt
                          className="h-11 w-11"
                          style={{ color: zone.primary }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Zone Name & 2-Color Identity */}
                  <div className="mt-4">
                    <h2
                      className={`font-heading text-2xl font-bold uppercase tracking-wide ${zone.titleClass}`}
                    >
                      {zone.name}
                    </h2>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="inline-flex -space-x-1">
                        <span
                          className="h-3 w-3 rounded-full border border-black/25"
                          style={{ backgroundColor: zone.primary }}
                        />
                        <span
                          className="h-3 w-3 rounded-full border border-black/25"
                          style={{ backgroundColor: zone.secondary }}
                        />
                      </span>
                      <span
                        className={`text-[11px] font-bold uppercase tracking-wider ${zone.mutedClass}`}
                      >
                        {zone.colorsLabel}
                      </span>
                    </div>
                    <p className={`mt-1.5 text-xs ${zone.mutedClass}`}>
                      {zone.region}
                    </p>
                  </div>
                </div>

                {/* Bottom Stats & Kickoff CTA */}
                <div
                  className={`relative z-10 border-t px-5 py-4 ${zone.dividerClass}`}
                >
                  {zone.active ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#0047AB]">
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" />
                          {mpPlayersCount} Players
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {mpVenuesCount} Turfs
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Trophy className="h-3.5 w-3.5" />
                          {tournamentsCount} Cups
                        </span>
                      </div>

                      <div
                        className="flex w-full items-center justify-center gap-2 rounded-xl py-2.5 font-heading text-xs font-bold uppercase tracking-widest shadow-md transition group-hover:brightness-110"
                        style={zone.ctaStyle}
                      >
                        <span>Kick Off &middot; Enter Zone</span>
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-xs">
                      <span
                        className={`inline-flex items-center gap-1.5 font-semibold ${zone.mutedClass}`}
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        {zone.schedule}
                      </span>
                      <span
                        className="font-heading text-[11px] font-bold uppercase tracking-wider"
                        style={{ color: zone.primary }}
                      >
                        Locked
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-20 mx-auto w-full max-w-6xl text-center text-xs text-white/45">
        &copy; {new Date().getFullYear()} 11 Brothers FC &middot; Eleven
        Brothers, One Badge
      </footer>

      {/* Fullscreen Football Kickoff Broadcast Transition */}
      <AnimatePresence>
        {entering && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#002366]"
          >
            {/* Expanding Stadium Pitch Shockwave Rings */}
            <motion.div
              initial={{ scale: 0.1, opacity: 0.9 }}
              animate={{ scale: 6, opacity: 0 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute h-40 w-40 rounded-full border-4 border-[#F5B82E]"
            />
            <motion.div
              initial={{ scale: 0.1, opacity: 0.7 }}
              animate={{ scale: 4.5, opacity: 0 }}
              transition={{
                duration: 0.85,
                delay: 0.1,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="pointer-events-none absolute h-40 w-40 rounded-full border-2 border-[#F8FAFF]"
            />

            {/* Diagonal Pitch Speed Streaks */}
            <motion.div
              initial={{ x: "-120%", opacity: 0 }}
              animate={{ x: "120%", opacity: [0, 1, 0] }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
              className="pointer-events-none absolute h-1.5 w-80 -rotate-12 rounded-full bg-gradient-to-r from-transparent via-[#F5B82E] to-transparent"
            />
            <motion.div
              initial={{ x: "-120%", opacity: 0 }}
              animate={{ x: "120%", opacity: [0, 0.8, 0] }}
              transition={{ duration: 0.8, delay: 0.08, ease: "easeInOut" }}
              className="pointer-events-none absolute mt-20 h-1 w-64 -rotate-12 rounded-full bg-gradient-to-r from-transparent via-white to-transparent"
            />

            {/* Flying Spinning Match Football + Kickoff Banner */}
            <div className="relative z-10 flex flex-col items-center text-center">
              <motion.div
                initial={{ x: -240, y: 80, scale: 0.45, rotate: -360 }}
                animate={{
                  x: [null, 0, 260],
                  y: [null, -14, -70],
                  scale: [null, 1.35, 0.9],
                  rotate: 720,
                }}
                transition={{
                  duration: 0.9,
                  times: [0, 0.52, 1],
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="h-20 w-20 drop-shadow-[0_14px_34px_rgba(245,184,46,0.55)]"
              >
                <svg viewBox="0 0 100 100" className="h-full w-full">
                  <circle
                    cx="50"
                    cy="50"
                    r="47"
                    fill="#F8FAFF"
                    stroke="#F5B82E"
                    strokeWidth="4"
                  />
                  <polygon
                    points="50,31 67,43 60,63 40,63 33,43"
                    fill="#001B52"
                    stroke="#F5B82E"
                    strokeWidth="2.5"
                  />
                  <polygon points="50,3 63,13 58,25 42,25 37,13" fill="#001B52" />
                  <polygon points="94,38 86,52 74,47 75,33 88,28" fill="#001B52" />
                  <polygon points="6,38 12,28 25,33 26,47 14,52" fill="#001B52" />
                  <polygon points="78,86 64,87 58,74 69,66 82,73" fill="#001B52" />
                  <polygon points="22,86 18,73 31,66 42,74 36,87" fill="#001B52" />
                </svg>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.35, delay: 0.12 }}
                className="mt-5 flex flex-col items-center"
              >
                <span className="rounded-full bg-[#F5B82E] px-3.5 py-1 font-heading text-xs font-bold uppercase tracking-[0.22em] text-[#001B52]">
                  Kickoff &middot; Mohammadpur Zone
                </span>
                <p className="mt-2 font-heading text-3xl font-bold uppercase tracking-wider text-white sm:text-4xl">
                  11 Brothers FC
                </p>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

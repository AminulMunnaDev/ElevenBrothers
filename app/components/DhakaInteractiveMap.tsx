"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Compass,
  MapPin,
  RotateCcw,
  Shield,
  Sparkles,
  UserPlus,
  Users,
} from "lucide-react";

export type DhakaZoneId = "mohammadpur" | "uttara" | "mirpur" | "demra";

type ZoneDef = {
  id: DhakaZoneId;
  name: string;
  colorsLabel: string;
  primary: string;
  secondary: string;
  lightCard: boolean;
  /** Percentage coordinates [x%, y%] inside the map stage */
  xPct: number;
  yPct: number;
  active: boolean;
  href?: string;
  tagline: string;
  schedule: string;
};

const ZONES: ZoneDef[] = [
  {
    id: "mohammadpur",
    name: "Mohammadpur",
    colorsLabel: "Snow White & Yellow",
    primary: "#F5B82E",
    secondary: "#F8FAFF",
    lightCard: true,
    xPct: 30,
    yPct: 58,
    active: true,
    href: "/mohammadpur",
    tagline: "Founding Zone · Go 7 Turf · Weekly 8v8 & Tournaments",
    schedule: "Every Thursday · 9:00 PM – 10:30 PM",
  },
  {
    id: "uttara",
    name: "Uttara",
    colorsLabel: "Purple & Black",
    primary: "#8B5CF6",
    secondary: "#13131C",
    lightCard: false,
    xPct: 48,
    yPct: 17,
    active: false,
    tagline: "North Dhaka Zone · Sector 7 & 11 Turfs",
    schedule: "Launching Soon",
  },
  {
    id: "mirpur",
    name: "Mirpur",
    colorsLabel: "Red & Black",
    primary: "#EF4444",
    secondary: "#181214",
    lightCard: false,
    xPct: 26,
    yPct: 35,
    active: false,
    tagline: "West Dhaka Zone · Mirpur 10 & 12 Grounds",
    schedule: "Launching Soon",
  },
  {
    id: "demra",
    name: "Demra",
    colorsLabel: "Orange & White",
    primary: "#F97316",
    secondary: "#FFFFFF",
    lightCard: true,
    xPct: 76,
    yPct: 66,
    active: false,
    tagline: "East Dhaka Zone · Demra & Staff Quarter Grounds",
    schedule: "Launching Soon",
  },
];

const CENTER_POS = { x: 50, y: 47 };
const HIT_RADIUS_PCT = 11.5;

export default function DhakaInteractiveMap({
  mpPlayersCount,
  mpVenuesCount,
}: {
  mpPlayersCount: number;
  mpVenuesCount: number;
}) {
  const router = useRouter();
  const stageRef = useRef<HTMLDivElement>(null);

  const [ball, setBall] = useState(CENTER_POS);
  const [ballRotation, setBallRotation] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [kicking, setKicking] = useState(false);
  const [hoveredZone, setHoveredZone] = useState<DhakaZoneId | null>(null);
  const [capturedZone, setCapturedZone] = useState<ZoneDef | null>(null);
  const [entering, setEntering] = useState(false);

  const lastPosRef = useRef(CENTER_POS);

  const findZoneAt = useCallback((xPct: number, yPct: number): ZoneDef | null => {
    for (const z of ZONES) {
      const dx = xPct - z.xPct;
      const dy = yPct - z.yPct;
      if (Math.hypot(dx, dy) <= HIT_RADIUS_PCT) {
        return z;
      }
    }
    return null;
  }, []);

  const triggerCapture = useCallback(
    (zone: ZoneDef) => {
      setCapturedZone(zone);
      setHoveredZone(zone.id);
      setBall({ x: zone.xPct, y: zone.yPct });
      if (zone.active && zone.href) {
        setEntering(true);
        setTimeout(() => {
          router.push(zone.href!);
        }, 980);
      }
    },
    [router]
  );

  const kickToZone = useCallback(
    (zone: ZoneDef) => {
      setKicking(true);
      setCapturedZone(null);
      setBallRotation((r) => r + 540);
      setBall({ x: zone.xPct, y: zone.yPct });
      lastPosRef.current = { x: zone.xPct, y: zone.yPct };

      setTimeout(() => {
        setKicking(false);
        triggerCapture(zone);
      }, 420);
    },
    [triggerCapture]
  );

  const resetBall = useCallback(() => {
    setEntering(false);
    setCapturedZone(null);
    setHoveredZone(null);
    setKicking(false);
    setBall(CENTER_POS);
    lastPosRef.current = CENTER_POS;
    setBallRotation((r) => r - 360);
  }, []);

  // Convert pointer client coords to stage percentage coords
  const clientToPct = useCallback((clientX: number, clientY: number) => {
    const el = stageRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const x = Math.max(4, Math.min(96, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.max(6, Math.min(94, ((clientY - rect.top) / rect.height) * 100));
    return { x, y };
  }, []);

  const handleBallPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setKicking(false);
    setCapturedZone(null);
    setEntering(false);
  };

  const handleBallPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const pt = clientToPct(e.clientX, e.clientY);
    if (!pt) return;

    const dx = pt.x - lastPosRef.current.x;
    const dy = pt.y - lastPosRef.current.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 0.1) {
      setBallRotation((r) => r + dist * 9 * (dx >= 0 ? 1 : -1));
      lastPosRef.current = pt;
    }

    setBall(pt);
    const hit = findZoneAt(pt.x, pt.y);
    setHoveredZone(hit?.id ?? null);
  };

  const handleBallPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setDragging(false);
    const pt = clientToPct(e.clientX, e.clientY) ?? ball;
    const hit = findZoneAt(pt.x, pt.y);
    if (hit) {
      triggerCapture(hit);
    }
  };

  // Keyboard WASD / Arrow dribbling
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const key = e.key.toLowerCase();
      let dx = 0;
      let dy = 0;
      if (key === "arrowup" || key === "w") dy = -3.2;
      else if (key === "arrowdown" || key === "s") dy = 3.2;
      else if (key === "arrowleft" || key === "a") dx = -3.2;
      else if (key === "arrowright" || key === "d") dx = 3.2;
      else return;

      e.preventDefault();
      setBall((prev) => {
        const next = {
          x: Math.max(5, Math.min(95, prev.x + dx)),
          y: Math.max(7, Math.min(93, prev.y + dy)),
        };
        lastPosRef.current = next;
        setBallRotation((r) => r + (dx >= 0 ? 42 : -42));
        const hit = findZoneAt(next.x, next.y);
        setHoveredZone(hit?.id ?? null);
        if (hit) {
          triggerCapture(hit);
        }
        return next;
      });
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [findZoneAt, triggerCapture]);

  const activeHoverDef = ZONES.find((z) => z.id === hoveredZone) ?? null;

  return (
    <div className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#080A10] px-4 py-4 text-white sm:px-6 sm:py-6">
      {/* Subtle 4-zone ambient corner glows */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute -left-28 top-1/3 h-[380px] w-[380px] rounded-full blur-[130px]"
          style={{ background: "rgba(245, 184, 46, 0.14)" }}
        />
        <div
          className="absolute left-1/3 -top-28 h-[340px] w-[340px] rounded-full blur-[130px]"
          style={{ background: "rgba(139, 92, 246, 0.15)" }}
        />
        <div
          className="absolute -left-16 -top-16 h-[300px] w-[300px] rounded-full blur-[120px]"
          style={{ background: "rgba(239, 68, 68, 0.12)" }}
        />
        <div
          className="absolute -bottom-24 -right-24 h-[380px] w-[380px] rounded-full blur-[130px]"
          style={{ background: "rgba(249, 115, 22, 0.14)" }}
        />
      </div>

      {/* Top Frosted Glass Brand Bar */}
      <header className="relative z-30 mx-auto flex w-full max-w-6xl items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-2 shadow-[0_14px_40px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-2xl sm:px-5">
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
            <p className="font-heading text-base font-bold leading-none tracking-wider text-white sm:text-lg">
              11 BROTHERS FC
            </p>
            <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#F5B82E]">
              <Compass className="h-3 w-3" />
              Interactive Dhaka Zone Map
            </p>
          </div>
        </div>

        <div className="hidden items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-3.5 py-1.5 text-xs text-white/80 lg:inline-flex">
          <Sparkles className="h-3.5 w-3.5 text-[#F5B82E]" />
          <span>Drag the football onto</span>
          <strong className="text-[#F5B82E]">Mohammadpur</strong>
          <span>to enter (or click any zone)</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetBall}
            title="Reset Ball to Center"
            aria-label="Reset ball to center"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/18 bg-white/10 text-white/85 transition hover:border-[#F5B82E] hover:text-[#F5B82E] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <Link
            href="/admin"
            title="Admin & Moderator Console"
            aria-label="Admin Dashboard"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/18 bg-white/10 text-white/85 transition hover:border-[#F5B82E] hover:text-[#F5B82E]"
          >
            <Shield className="h-4 w-4" />
          </Link>

          <Link
            href="/account"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#F5B82E] px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-[#001B52] shadow transition hover:bg-[#FFCF4D]"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Player Portal</span>
          </Link>
        </div>
      </header>

      {/* Center Interactive 2D SVG Dhaka Tactical Pitch Board */}
      <section className="relative z-20 mx-auto my-4 flex w-full max-w-5xl flex-1 flex-col items-center justify-center">
        <div
          ref={stageRef}
          className="relative aspect-[16/10] w-full max-h-[68vh] min-h-[380px] overflow-hidden rounded-3xl border border-white/15 bg-[#0D111A]/90 shadow-[0_30px_90px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-xl select-none touch-none"
        >
          {/* High-Craft Illustrated SVG Dhaka Map */}
          <svg
            viewBox="0 0 1000 625"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="dhakaFill" cx="48%" cy="46%" r="54%">
                <stop offset="0%" stopColor="#1B2335" />
                <stop offset="70%" stopColor="#121826" />
                <stop offset="100%" stopColor="#0C101B" />
              </radialGradient>
              <pattern
                id="tacticalGrid"
                width="40"
                height="40"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="rgba(255,255,255,0.04)"
                  strokeWidth="1"
                />
              </pattern>
            </defs>

            {/* Background tactical grid */}
            <rect width="1000" height="625" fill="url(#tacticalGrid)" />

            {/* Buriganga, Turag & Balu Rivers */}
            <path
              d="M 165 40 C 140 165, 130 285, 175 415 C 215 520, 320 575, 520 595"
              fill="none"
              stroke="rgba(56, 189, 248, 0.22)"
              strokeWidth="22"
              strokeLinecap="round"
            />
            <path
              d="M 825 60 C 865 200, 880 340, 855 560"
              fill="none"
              stroke="rgba(56, 189, 248, 0.18)"
              strokeWidth="18"
              strokeLinecap="round"
            />

            {/* Sculpted Dhaka City Metropolitan Landmass */}
            <path
              d="M 410 55
                 C 470 42, 545 52, 585 95
                 C 635 148, 675 215, 725 275
                 C 785 330, 845 375, 835 450
                 C 820 515, 745 545, 650 555
                 C 550 568, 440 572, 345 540
                 C 260 510, 200 445, 185 355
                 C 170 265, 195 190, 255 135
                 C 305 90, 355 68, 410 55 Z"
              fill="url(#dhakaFill)"
              stroke="rgba(255, 255, 255, 0.16)"
              strokeWidth="2.5"
            />

            {/* Inner topographic contour */}
            <path
              d="M 420 82
                 C 475 72, 535 80, 568 115
                 C 612 162, 650 225, 695 280
                 C 750 330, 805 372, 795 438
                 C 782 492, 718 520, 635 528
                 C 545 538, 448 542, 362 514
                 C 288 488, 232 430, 218 352
                 C 205 275, 226 208, 280 158
                 C 325 118, 370 92, 420 82 Z"
              fill="none"
              stroke="rgba(245, 184, 46, 0.14)"
              strokeWidth="1.2"
              strokeDasharray="6 6"
            />

            {/* Major Dhaka Tactical Pass / Road Corridors connecting the 4 Zones */}
            <g
              fill="none"
              stroke="rgba(248, 250, 255, 0.16)"
              strokeWidth="2.2"
              strokeDasharray="7 7"
            >
              {/* Uttara -> Mirpur -> Mohammadpur */}
              <path d="M 480 106 Q 360 155 260 218 T 300 362" />
              {/* Uttara -> Center -> Demra */}
              <path d="M 480 106 Q 515 215 500 295 T 760 412" />
              {/* Mohammadpur -> Center -> Demra */}
              <path d="M 300 362 Q 415 320 500 295 T 760 412" />
            </g>

            {/* Live dotted aim line from kickoff center to football while dragging */}
            <line
              x1={CENTER_POS.x * 10}
              y1={CENTER_POS.y * 6.25}
              x2={ball.x * 10}
              y2={ball.y * 6.25}
              stroke={activeHoverDef?.primary ?? "#F5B82E"}
              strokeWidth="2.2"
              strokeDasharray="6 6"
              strokeOpacity={dragging ? 0.75 : 0.28}
            />
          </svg>

          {/* Center Kickoff Circle with Compact Club Logo */}
          <div
            style={{ left: `${CENTER_POS.x}%`, top: `${CENTER_POS.y}%` }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-full border border-dashed border-[#F5B82E]/35 bg-white/[0.03] sm:h-24 sm:w-24">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.png"
                alt="11 Brothers FC"
                className="h-8 w-8 object-contain opacity-30 sm:h-10 sm:w-10"
              />
            </div>
          </div>

          {/* 4 Signature Zone Goal Targets */}
          {ZONES.map((zone) => {
            const isHot =
              hoveredZone === zone.id || capturedZone?.id === zone.id;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => kickToZone(zone)}
                style={{ left: `${zone.xPct}%`, top: `${zone.yPct}%` }}
                className="group absolute -translate-x-1/2 -translate-y-1/2 focus-visible:outline-none cursor-pointer"
              >
                {/* Pulsing radar ring */}
                <span
                  className="pointer-events-none absolute inset-0 -m-3 rounded-full animate-ping"
                  style={{
                    backgroundColor: zone.primary,
                    opacity: zone.active ? 0.2 : 0.08,
                    animationDuration: zone.active ? "2.2s" : "3.6s",
                  }}
                />

                {/* Goal Target Disc */}
                <div
                  className="relative flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 shadow-xl transition-transform duration-200 sm:h-20 sm:w-20"
                  style={{
                    backgroundColor: zone.secondary,
                    borderColor: zone.primary,
                    boxShadow: isHot
                      ? `0 0 0 6px ${zone.primary}44, 0 12px 30px rgba(0,0,0,0.6)`
                      : `0 0 0 3px ${zone.primary}22, 0 10px 24px rgba(0,0,0,0.5)`,
                    transform: isHot ? "scale(1.14)" : "scale(1)",
                  }}
                >
                  {zone.active ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src="/logo.png"
                      alt="Mohammadpur 11 Brothers FC"
                      className="h-7 w-7 object-contain sm:h-8 sm:w-8"
                    />
                  ) : (
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-full font-heading text-xs font-bold sm:h-9 sm:w-9"
                      style={{
                        backgroundColor: zone.primary,
                        color: "#FFFFFF",
                      }}
                    >
                      11
                    </span>
                  )}
                </div>

                {/* Crisp Zone Label Pill */}
                <div
                  className="mt-2 flex flex-col items-center whitespace-nowrap rounded-xl border px-2.5 py-1 shadow-lg backdrop-blur-md transition-transform"
                  style={{
                    backgroundColor: zone.lightCard
                      ? "rgba(255, 255, 255, 0.96)"
                      : "rgba(15, 16, 24, 0.94)",
                    borderColor: zone.primary,
                    color: zone.lightCard ? "#0F172A" : "#FFFFFF",
                  }}
                >
                  <span className="font-heading text-xs font-bold uppercase tracking-wider leading-none">
                    {zone.name}
                  </span>
                  <span
                    className="mt-0.5 text-[9px] font-bold uppercase tracking-widest leading-none"
                    style={{ color: zone.primary }}
                  >
                    {zone.active ? "● Live · Drop Here" : "Coming Soon"}
                  </span>
                </div>
              </button>
            );
          })}

          {/* Interactive Draggable & Rolling Football */}
          <motion.div
            onPointerDown={handleBallPointerDown}
            onPointerMove={handleBallPointerMove}
            onPointerUp={handleBallPointerUp}
            onPointerCancel={handleBallPointerUp}
            animate={{
              left: `${ball.x}%`,
              top: `${ball.y}%`,
              scale: dragging ? 1.18 : kicking ? [1, 1.38, 1] : 1,
            }}
            transition={
              dragging
                ? { type: "tween", duration: 0 }
                : { type: "spring", stiffness: 260, damping: 24 }
            }
            role="button"
            tabIndex={0}
            aria-label="Draggable 11 Brothers FC football — drag onto Mohammadpur to enter"
            className="absolute z-30 -translate-x-1/2 -translate-y-1/2 cursor-grab active:cursor-grabbing focus-visible:outline-none"
          >
            {/* Dynamic ground shadow under the ball */}
            <div
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-[88%] h-3.5 w-11 -translate-x-1/2 rounded-full bg-black/70 blur-[4px] transition-transform"
              style={{
                transform: dragging
                  ? "translateX(-50%) scale(1.25)"
                  : "translateX(-50%) scale(1)",
              }}
            />

            {/* Luminous outer aiming halo */}
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-2 rounded-full border border-dashed transition-colors"
              style={{
                borderColor: activeHoverDef?.primary ?? "rgba(245, 184, 46, 0.7)",
              }}
            />

            {/* Crisp High-Detail Vector Football */}
            <div
              style={{ transform: `rotate(${ballRotation}deg)` }}
              className="relative flex h-12 w-12 items-center justify-center rounded-full shadow-[0_10px_25px_rgba(0,0,0,0.65)] sm:h-14 sm:w-14"
            >
              <svg viewBox="0 0 100 100" className="h-full w-full">
                <defs>
                  <radialGradient id="ballShade" cx="35%" cy="30%" r="68%">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="65%" stopColor="#E6EEFA" />
                    <stop offset="100%" stopColor="#94A3B8" />
                  </radialGradient>
                </defs>
                <circle
                  cx="50"
                  cy="50"
                  r="47"
                  fill="url(#ballShade)"
                  stroke="#F5B82E"
                  strokeWidth="3"
                />
                {/* Classic Soccer Pentagon Pattern */}
                <polygon
                  points="50,31 67,43 60,63 40,63 33,43"
                  fill="#0F172A"
                  stroke="#F5B82E"
                  strokeWidth="2"
                />
                <polygon points="50,3 63,13 58,25 42,25 37,13" fill="#0F172A" />
                <polygon points="94,38 86,52 74,47 75,33 88,28" fill="#0F172A" />
                <polygon points="6,38 12,28 25,33 26,47 14,52" fill="#0F172A" />
                <polygon points="78,86 64,87 58,74 69,66 82,73" fill="#0F172A" />
                <polygon points="22,86 18,73 31,66 42,74 36,87" fill="#0F172A" />
                {/* Panel seams */}
                <g stroke="#334155" strokeWidth="1.6">
                  <line x1="50" y1="31" x2="50" y2="25" />
                  <line x1="67" y1="43" x2="74" y2="41" />
                  <line x1="33" y1="43" x2="26" y2="41" />
                  <line x1="60" y1="63" x2="66" y2="68" />
                  <line x1="40" y1="63" x2="34" y2="68" />
                </g>
              </svg>
            </div>
          </motion.div>

          {/* Floating Goal / Zone Capture Card */}
          <AnimatePresence>
            {capturedZone && (
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                transition={{ type: "spring", stiffness: 360, damping: 28 }}
                className="absolute left-1/2 top-4 z-40 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border-2 p-4 shadow-2xl backdrop-blur-2xl"
                style={{
                  backgroundColor: capturedZone.lightCard
                    ? "rgba(255, 255, 255, 0.96)"
                    : "rgba(15, 16, 24, 0.95)",
                  borderColor: capturedZone.primary,
                  color: capturedZone.lightCard ? "#0F172A" : "#FFFFFF",
                }}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-black/10 bg-white p-1 shadow">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/logo.png"
                      alt="11 Brothers FC"
                      className="h-6 w-6 object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <span
                      className="inline-block rounded-full px-2.5 py-0.5 font-heading text-[10px] font-bold uppercase tracking-widest"
                      style={{
                        backgroundColor: capturedZone.primary,
                        color:
                          capturedZone.id === "mohammadpur"
                            ? "#001B52"
                            : "#FFFFFF",
                      }}
                    >
                      {capturedZone.active
                        ? "GOAL! OPENING MOHAMMADPUR"
                        : `${capturedZone.colorsLabel} · COMING SOON`}
                    </span>
                    <h2 className="mt-1 truncate font-heading text-xl font-bold uppercase leading-none">
                      {capturedZone.name} Zone
                    </h2>
                  </div>
                </div>

                {capturedZone.active ? (
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-black/10 pt-3">
                    <div className="flex items-center gap-3 text-xs font-bold text-[#0047AB]">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        {mpPlayersCount} Players
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {mpVenuesCount} Turfs
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#002366] px-3 py-1.5 text-xs font-bold text-[#F5B82E]">
                      {entering ? "Entering..." : "Enter"}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                ) : (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3">
                    <span className="text-xs font-semibold opacity-75">
                      {capturedZone.tagline}
                    </span>
                    <button
                      type="button"
                      onClick={() => kickToZone(ZONES[0])}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#F5B82E] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#001B52] hover:bg-[#FFCF4D] cursor-pointer"
                    >
                      Kick to Mohammadpur
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Bottom 4-Zone Quick-Kick Glass Dock */}
      <footer className="relative z-30 mx-auto w-full max-w-5xl">
        <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-white/15 bg-white/[0.06] p-2.5 shadow-[0_18px_50px_rgba(0,0,0,0.55)] backdrop-blur-2xl sm:grid-cols-4">
          {ZONES.map((z) => {
            const selected = hoveredZone === z.id || capturedZone?.id === z.id;
            return (
              <button
                key={z.id}
                type="button"
                onClick={() => kickToZone(z)}
                className="group flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition hover:-translate-y-0.5 cursor-pointer"
                style={{
                  borderColor: selected ? z.primary : "rgba(255,255,255,0.14)",
                  backgroundColor: selected
                    ? `${z.primary}22`
                    : "rgba(255,255,255,0.04)",
                }}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-flex shrink-0 -space-x-1">
                      <span
                        className="h-3 w-3 rounded-full border border-black/30"
                        style={{ backgroundColor: z.primary }}
                      />
                      <span
                        className="h-3 w-3 rounded-full border border-black/30"
                        style={{ backgroundColor: z.secondary }}
                      />
                    </span>
                    <span className="truncate font-heading text-sm font-bold uppercase tracking-wide text-white">
                      {z.name}
                    </span>
                  </div>
                  <p
                    className="mt-0.5 truncate text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: z.primary }}
                  >
                    {z.active ? "Live · Kick Here" : z.colorsLabel}
                  </p>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                  style={{ color: z.primary }}
                />
              </button>
            );
          })}
        </div>
      </footer>

      {/* Fullscreen Football Kickoff Transition Wipe */}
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
                  duration: 0.92,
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

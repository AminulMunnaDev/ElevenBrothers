"use client";

import { usePathname } from "next/navigation";

/**
 * Lightweight, GPU-accelerated pure CSS + inline SVG football stadium background
 * in 11 Brothers FC's original Navy (#071433 / #0A1F5C), Royal Blue (#1E4FD8), and Gold (#F5A623) palette.
 * - Fixed, pointer-events: none, zero JS animation loops, zero canvas/Three.js.
 * - Automatically hidden on /admin so the War-Room dashboard stays crisp and distraction-free.
 * - Motion disabled automatically under prefers-reduced-motion via CSS.
 */
export default function StadiumBackground() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#071433]"
    >
      {/* Top-left royal blue & top-right championship gold stadium floodlights */}
      <div
        className="animate-floodlight-left absolute -left-24 -top-28 h-[540px] w-[540px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(30, 79, 216, 0.95) 0%, rgba(77, 127, 255, 0.35) 42%, transparent 72%)",
          opacity: 0.08,
        }}
      />
      <div
        className="animate-floodlight-right absolute -right-24 -top-28 h-[520px] w-[520px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(245, 166, 35, 0.85) 0%, rgba(255, 201, 77, 0.25) 42%, transparent 72%)",
          opacity: 0.065,
        }}
      />

      {/* Gentle glowing gradient sweep (GPU translate3d + opacity only) */}
      <div
        className="animate-pitch-sweep absolute -inset-x-1/4 top-1/4 h-[380px] blur-3xl"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(77, 127, 255, 0.45) 45%, rgba(245, 166, 35, 0.35) 60%, transparent 100%)",
          opacity: 0.06,
        }}
      />

      {/* Faint inline SVG pitch-line geometry (center circle, penalty boxes & arcs, corner arcs) */}
      <svg
        className="h-full w-full opacity-[0.075]"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g stroke="#4D7FFF" strokeWidth="1.25">
          {/* Outer touchline */}
          <rect x="64" y="48" width="1312" height="804" rx="2" />

          {/* Halfway line */}
          <line x1="720" y1="48" x2="720" y2="852" />

          {/* Center circle & kickoff spot */}
          <circle cx="720" cy="450" r="126" stroke="#F5A623" />
          <circle cx="720" cy="450" r="4" fill="#F5A623" stroke="#F5A623" />

          {/* Left penalty box, 6-yard box, penalty spot & arc */}
          <rect x="64" y="218" width="214" height="464" />
          <rect x="64" y="336" width="76" height="228" />
          <circle cx="212" cy="450" r="3.5" fill="#4D7FFF" />
          <path d="M 278 362 A 104 104 0 0 1 278 538" />

          {/* Right penalty box, 6-yard box, penalty spot & arc */}
          <rect x="1162" y="218" width="214" height="464" />
          <rect x="1300" y="336" width="76" height="228" />
          <circle cx="1228" cy="450" r="3.5" fill="#4D7FFF" />
          <path d="M 1162 362 A 104 104 0 0 0 1162 538" />

          {/* Corner arcs */}
          <path d="M 64 78 A 30 30 0 0 0 94 48" />
          <path d="M 1346 48 A 30 30 0 0 0 1376 78" />
          <path d="M 64 822 A 30 30 0 0 1 94 852" />
          <path d="M 1346 852 A 30 30 0 0 1 1376 822" />
        </g>
      </svg>

      {/* Soft bottom vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 85% 70% at 50% 30%, transparent 45%, rgba(7, 20, 51, 0.85) 100%)",
        }}
      />
    </div>
  );
}

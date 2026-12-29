"use client";

import { usePathname } from "next/navigation";

/**
 * Lightweight, GPU-accelerated pure CSS + inline SVG football stadium background
 * in the 60% Cobalt Blue (#002366 / #003580 / #0047AB), 30% Snow White (#F8FAFF),
 * and 10% Solar Gold (#F5B82E) palette.
 * - Fixed, pointer-events: none, zero JS animation loops.
 * - Automatically hidden on /admin so the Admin Console manages its own surface.
 */
export default function StadiumBackground() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin") || pathname === "/") return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{
        background:
          "linear-gradient(160deg, #0047AB 0%, #003580 48%, #002366 100%)",
      }}
    >
      {/* Top-left bright cobalt & top-right solar gold stadium floodlights */}
      <div
        className="animate-floodlight-left absolute -left-24 -top-28 h-[560px] w-[560px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(30, 100, 220, 0.95) 0%, rgba(248, 250, 255, 0.22) 45%, transparent 72%)",
        }}
      />
      <div
        className="animate-floodlight-right absolute -right-24 -top-28 h-[500px] w-[500px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(245, 184, 46, 0.58) 0%, rgba(245, 184, 46, 0.16) 40%, transparent 72%)",
        }}
      />

      {/* Gentle glowing gradient sweep (GPU translate3d + opacity only) */}
      <div
        className="animate-pitch-sweep absolute -inset-x-1/4 top-1/4 h-[380px] blur-3xl"
        style={{
          background:
            "linear-gradient(90deg, transparent 0%, rgba(248, 250, 255, 0.32) 45%, rgba(245, 184, 46, 0.28) 62%, transparent 100%)",
        }}
      />

      {/* Crisp Snow White inline SVG pitch-line geometry with Solar Gold center circle */}
      <svg
        className="h-full w-full opacity-[0.1]"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g stroke="#F8FAFF" strokeWidth="1.25">
          {/* Outer touchline */}
          <rect x="64" y="48" width="1312" height="804" rx="2" />

          {/* Halfway line */}
          <line x1="720" y1="48" x2="720" y2="852" />

          {/* Center circle & kickoff spot in Solar Gold */}
          <circle cx="720" cy="450" r="126" stroke="#F5B82E" strokeWidth="1.6" />
          <circle cx="720" cy="450" r="4.5" fill="#F5B82E" stroke="#F5B82E" />

          {/* Left penalty box, 6-yard box, penalty spot & arc */}
          <rect x="64" y="218" width="214" height="464" />
          <rect x="64" y="336" width="76" height="228" />
          <circle cx="212" cy="450" r="3.5" fill="#F8FAFF" />
          <path d="M 278 362 A 104 104 0 0 1 278 538" />

          {/* Right penalty box, 6-yard box, penalty spot & arc */}
          <rect x="1162" y="218" width="214" height="464" />
          <rect x="1300" y="336" width="76" height="228" />
          <circle cx="1228" cy="450" r="3.5" fill="#F8FAFF" />
          <path d="M 1162 362 A 104 104 0 0 0 1162 538" />

          {/* Corner arcs */}
          <path d="M 64 78 A 30 30 0 0 0 94 48" />
          <path d="M 1346 48 A 30 30 0 0 0 1376 78" />
          <path d="M 64 822 A 30 30 0 0 1 94 852" />
          <path d="M 1346 852 A 30 30 0 0 1 1376 822" />
        </g>
      </svg>

      {/* Soft cobalt depth vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 85% 75% at 50% 25%, transparent 45%, rgba(0, 27, 82, 0.65) 100%)",
        }}
      />
    </div>
  );
}

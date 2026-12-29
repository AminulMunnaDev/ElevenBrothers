"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

type SpotlightCardProps = React.HTMLAttributes<HTMLDivElement> & {
  glowColor?: "lime" | "cobalt";
  surface?: "cobalt" | "snow";
};

export default function SpotlightCard({
  children,
  className,
  glowColor = "lime",
  surface = "cobalt",
  ...props
}: SpotlightCardProps) {
  const divRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!divRef.current) return;
    const rect = divRef.current.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  }

  const isSnow = surface === "snow";

  const borderGlow =
    glowColor === "lime"
      ? "rgba(245, 184, 46, 0.78)"
      : "rgba(0, 71, 171, 0.65)";

  const innerGlow = isSnow
    ? glowColor === "lime"
      ? "rgba(245, 184, 46, 0.16)"
      : "rgba(0, 71, 171, 0.08)"
    : glowColor === "lime"
    ? "rgba(245, 184, 46, 0.14)"
    : "rgba(248, 250, 255, 0.12)";

  return (
    <div
      ref={divRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setOpacity(1)}
      onMouseLeave={() => setOpacity(0)}
      className={cn(
        "group relative overflow-hidden rounded-2xl transition-colors duration-300",
        isSnow
          ? "snow-panel hover:border-brand-cobalt/50"
          : "glass-panel border border-brand-snow/16 text-brand-snow hover:border-brand-lime/45",
        className
      )}
      {...props}
    >
      {/* Spotlight radial border sheen */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-300"
        style={{
          opacity,
          background: `radial-gradient(380px circle at ${pos.x}px ${pos.y}px, ${borderGlow}, transparent 45%)`,
          mask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
          maskComposite: "exclude",
          WebkitMaskComposite: "xor",
          padding: "1.5px",
        }}
      />

      {/* Inner spotlight bloom */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity,
          background: `radial-gradient(420px circle at ${pos.x}px ${pos.y}px, ${innerGlow}, transparent 55%)`,
        }}
      />

      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

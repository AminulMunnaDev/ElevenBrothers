"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

type SpotlightCardProps = React.HTMLAttributes<HTMLDivElement> & {
  glowColor?: "gold" | "blue";
};

export default function SpotlightCard({
  children,
  className,
  glowColor = "gold",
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

  const borderGlow =
    glowColor === "gold"
      ? "rgba(245, 166, 35, 0.45)"
      : "rgba(77, 127, 255, 0.5)";

  const innerGlow =
    glowColor === "gold"
      ? "rgba(245, 166, 35, 0.14)"
      : "rgba(30, 79, 216, 0.22)";

  return (
    <div
      ref={divRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setOpacity(1)}
      onMouseLeave={() => setOpacity(0)}
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-white/10 glass-panel transition-colors duration-300 hover:border-white/20",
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
          padding: "1px",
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

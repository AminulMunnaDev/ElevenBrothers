"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

export default function ScrollReveal({
  children,
  className,
  stagger = 0.08,
  y = 28,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  y?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const items = el.querySelectorAll("[data-reveal]");
      const targets = items.length > 0 ? items : [el];

      gsap.from(targets, {
        y,
        opacity: 0,
        duration: 0.72,
        stagger,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: el,
          start: "top 86%",
          once: true,
        },
      });
    });

    return () => mm.revert();
  }, [stagger, y]);

  return (
    <div ref={containerRef} className={cn(className)}>
      {children}
    </div>
  );
}

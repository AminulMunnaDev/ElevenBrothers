"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger, SplitText);

type KineticTextProps = {
  children: React.ReactNode;
  as?: "h1" | "h2" | "h3" | "p" | "div";
  className?: string;
  triggerOnScroll?: boolean;
  delay?: number;
  splitBy?: "words" | "chars";
};

export default function KineticText({
  children,
  as: Tag = "h2",
  className,
  triggerOnScroll = true,
  delay = 0,
  splitBy = "words",
}: KineticTextProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const split = SplitText.create(el, {
        type: splitBy === "chars" ? "words,chars" : "words",
      });

      const targets = splitBy === "chars" ? split.chars : split.words;

      gsap.from(targets, {
        y: 36,
        opacity: 0,
        rotateX: -28,
        transformOrigin: "50% 100%",
        duration: 0.78,
        delay,
        stagger: splitBy === "chars" ? 0.022 : 0.055,
        ease: "power4.out",
        ...(triggerOnScroll
          ? {
              scrollTrigger: {
                trigger: el,
                start: "top 88%",
                once: true,
              },
            }
          : {}),
      });

      return () => {
        split.revert();
      };
    });

    return () => mm.revert();
  }, [triggerOnScroll, delay, splitBy]);

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      className={cn("[perspective:800px]", className)}
    >
      {children}
    </Tag>
  );
}

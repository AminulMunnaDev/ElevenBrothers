"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionConfig } from "motion/react";

gsap.registerPlugin(ScrollTrigger);

function isInsideScrollableElement(node: HTMLElement | null): boolean {
  let el: HTMLElement | null = node;
  while (el && el !== document.body && el !== document.documentElement) {
    if (el.hasAttribute("data-lenis-prevent")) return true;
    const tag = el.tagName;
    if (tag === "TEXTAREA" || tag === "SELECT") return true;

    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    if (
      (overflowY === "auto" || overflowY === "scroll") &&
      el.scrollHeight > el.clientHeight + 1
    ) {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

export default function AppProviders({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    // Keep admin dashboard 100% native scroll for tables, forms, and middle-click autoscroll
    if (isAdmin) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return;

    const lenis = new Lenis({
      duration: 0.9,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
      autoRaf: false,
      prevent: (node) => isInsideScrollableElement(node),
    });

    lenis.on("scroll", ScrollTrigger.update);

    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    // Allow Windows middle-mouse-button click autoscroll to work natively without Lenis fighting it
    let middleAutoscrollActive = false;

    const onMouseDown = (e: MouseEvent) => {
      if (e.button === 1) {
        middleAutoscrollActive = !middleAutoscrollActive;
        if (middleAutoscrollActive) {
          lenis.stop();
        } else {
          lenis.start();
        }
      } else if (middleAutoscrollActive) {
        middleAutoscrollActive = false;
        lenis.start();
      }
    };

    const onWheelOrKey = () => {
      if (middleAutoscrollActive) {
        middleAutoscrollActive = false;
        lenis.start();
      }
    };

    const onReducedMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        lenis.stop();
      } else {
        lenis.start();
      }
    };

    window.addEventListener("mousedown", onMouseDown, { passive: true });
    window.addEventListener("wheel", onWheelOrKey, { passive: true });
    window.addEventListener("keydown", onWheelOrKey, { passive: true });
    mediaQuery.addEventListener("change", onReducedMotionChange);

    return () => {
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("wheel", onWheelOrKey);
      window.removeEventListener("keydown", onWheelOrKey);
      mediaQuery.removeEventListener("change", onReducedMotionChange);
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
    };
  }, [isAdmin]);

  // Keep ScrollTrigger measurements accurate after client route transitions
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(id);
  }, [pathname]);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

"use client";

import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

type KineticTextProps = {
  children: React.ReactNode;
  as?: "h1" | "h2" | "h3" | "p" | "div";
  className?: string;
  triggerOnScroll?: boolean;
  delay?: number;
  splitBy?: "words" | "chars";
};

const MOTION_TAGS = {
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  p: motion.p,
  div: motion.div,
} as const;

/**
 * React-19 safe kinetic heading reveal using Motion (zero DOM node mutation,
 * preventing NotFoundError: removeChild during Next.js route transitions).
 */
export default function KineticText({
  children,
  as = "h2",
  className,
  triggerOnScroll = true,
  delay = 0,
}: KineticTextProps) {
  const prefersReducedMotion = useReducedMotion();
  const MotionTag = MOTION_TAGS[as];

  if (prefersReducedMotion) {
    const PlainTag = as;
    return <PlainTag className={className}>{children}</PlainTag>;
  }

  return (
    <MotionTag
      initial={{ opacity: 0, y: 22 }}
      {...(triggerOnScroll
        ? {
            whileInView: { opacity: 1, y: 0 },
            viewport: { once: true, amount: 0.2 },
          }
        : {
            animate: { opacity: 1, y: 0 },
          })}
      transition={{
        duration: 0.55,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn(className)}
    >
      {children}
    </MotionTag>
  );
}

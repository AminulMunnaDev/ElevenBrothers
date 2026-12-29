import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 font-heading text-xs font-semibold uppercase tracking-wider transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-brand-lime/70 bg-brand-lime text-brand-ink shadow-[0_0_16px_rgba(245,184,46,0.28)]",
        limeOutline:
          "border-brand-lime/55 bg-brand-lime/15 text-brand-lime",
        cobalt:
          "border-brand-cobalt/30 bg-brand-cobalt text-brand-snow",
        snow:
          "border-brand-snow-border bg-brand-snow text-brand-cobalt",
        outline:
          "border-brand-snow/30 bg-brand-cobalt-deep/50 text-brand-snow",
        outlineLight:
          "border-brand-snow-border bg-brand-snow-soft text-brand-ink-muted",
        win:
          "border-brand-lime-deep/60 bg-brand-lime text-brand-ink",
        draw:
          "border-brand-cobalt/35 bg-brand-snow-soft text-brand-cobalt",
        loss:
          "border-rose-500/40 bg-rose-500/15 text-rose-600",
        lossDark:
          "border-rose-400/45 bg-rose-500/20 text-rose-200",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };

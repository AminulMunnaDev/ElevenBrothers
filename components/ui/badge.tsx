import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 font-heading text-xs font-semibold uppercase tracking-wider transition-colors",
  {
    variants: {
      variant: {
        default:
          "border-brand-gold/40 bg-brand-gold/15 text-brand-gold-light",
        blue:
          "border-brand-blue-light/40 bg-brand-blue/20 text-brand-blue-light",
        navy:
          "border-white/15 bg-brand-navy/80 text-white/90",
        outline:
          "border-white/20 bg-transparent text-white/75",
        win:
          "border-emerald-400/40 bg-emerald-500/20 text-emerald-300",
        draw:
          "border-brand-gold/40 bg-brand-gold-dark/30 text-brand-gold-light",
        loss:
          "border-red-400/40 bg-red-500/20 text-red-300",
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

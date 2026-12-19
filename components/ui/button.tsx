import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold/80 focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy-dark disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-brand-gold text-brand-navy-dark shadow-[0_0_24px_rgba(245,166,35,0.28)] hover:bg-brand-gold-light hover:shadow-[0_0_32px_rgba(245,166,35,0.45)]",
        secondary:
          "bg-brand-navy/80 text-white border border-white/15 hover:border-brand-blue-light/60 hover:bg-brand-navy",
        outline:
          "border border-white/20 bg-white/[0.04] text-white backdrop-blur-sm hover:border-brand-gold/70 hover:bg-white/[0.08] hover:text-brand-gold-light",
        ghost:
          "text-white/75 hover:bg-white/10 hover:text-white",
        blue:
          "bg-brand-blue text-white shadow-[0_0_22px_rgba(30,79,216,0.38)] hover:bg-brand-blue-light",
        destructive:
          "bg-red-600 text-white hover:bg-red-500",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-12 rounded-lg px-7 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = "Button";

export { Button, buttonVariants };

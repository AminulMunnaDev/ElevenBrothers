import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-lime focus-visible:ring-offset-2 focus-visible:ring-offset-brand-cobalt-deep disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-brand-lime text-brand-ink shadow-[0_0_24px_rgba(245,184,46,0.34)] hover:bg-brand-lime-bright hover:shadow-[0_0_32px_rgba(245,184,46,0.52)]",
        secondary:
          "bg-brand-cobalt text-brand-snow border border-brand-cobalt-bright/50 hover:bg-brand-cobalt-bright",
        snow:
          "bg-brand-snow text-brand-cobalt border border-brand-snow-border hover:bg-brand-snow-soft shadow-sm",
        outline:
          "border border-brand-snow/30 bg-brand-cobalt-deep/45 text-brand-snow backdrop-blur-sm hover:border-brand-lime hover:text-brand-lime",
        outlineLight:
          "border border-brand-snow-border bg-brand-snow text-brand-ink hover:border-brand-cobalt hover:bg-brand-snow-soft",
        ghost:
          "text-brand-snow/80 hover:bg-brand-snow/12 hover:text-brand-snow",
        ghostLight:
          "text-brand-ink-muted hover:bg-brand-snow-soft hover:text-brand-ink",
        destructive:
          "bg-rose-600 text-white hover:bg-rose-500",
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

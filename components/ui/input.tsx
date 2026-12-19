import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => (
  <input
    type={type}
    ref={ref}
    className={cn(
      "flex h-10 w-full rounded-lg border border-white/15 bg-brand-navy-dark/70 px-3.5 py-2 text-sm text-white placeholder:text-white/35 backdrop-blur-sm transition-colors focus:border-brand-gold/80 focus:outline-none focus:ring-2 focus:ring-brand-gold/25 disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export { Input };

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
      "flex h-10 w-full rounded-lg border border-brand-snow-border bg-white px-3.5 py-2 text-sm text-brand-ink placeholder:text-brand-ink-muted/60 transition-colors focus:border-brand-cobalt focus:outline-none focus:ring-2 focus:ring-brand-lime/60 disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

export { Input };

import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "flex min-h-[88px] w-full rounded-lg border border-white/15 bg-brand-navy-dark/70 px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 backdrop-blur-sm transition-colors focus:border-brand-gold/80 focus:outline-none focus:ring-2 focus:ring-brand-gold/25 disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export { Textarea };

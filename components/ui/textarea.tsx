import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "flex min-h-[88px] w-full rounded-lg border border-brand-snow-border bg-white px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-brand-ink-muted/60 transition-colors focus:border-brand-cobalt focus:outline-none focus:ring-2 focus:ring-brand-lime/60 disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export { Textarea };

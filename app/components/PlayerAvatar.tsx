import Image from "next/image";
import { cn } from "@/lib/utils";

type PlayerAvatarProps = {
  photo: string | null | undefined;
  fullName: string;
  jerseyNumber: number;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const sizeMap = {
  sm: {
    box: "h-9 w-9 rounded-lg",
    text: "text-xs",
    badge: "text-[9px] px-1",
  },
  md: {
    box: "h-14 w-14 rounded-xl",
    text: "text-xl",
    badge: "text-[10px] px-1.5",
  },
  lg: {
    box: "h-24 w-24 sm:h-28 sm:w-28 rounded-2xl",
    text: "text-4xl",
    badge: "text-xs px-2 py-0.5",
  },
};

export default function PlayerAvatar({
  photo,
  fullName,
  jerseyNumber,
  size = "md",
  className,
}: PlayerAvatarProps) {
  const s = sizeMap[size];

  if (photo) {
    return (
      <div
        className={cn(
          "relative shrink-0 overflow-hidden border-2 border-brand-cobalt bg-brand-cobalt-deep shadow-[0_6px_18px_rgba(0,35,102,0.3)]",
          s.box,
          className
        )}
      >
        <Image
          src={photo}
          alt={fullName}
          fill
          unoptimized
          sizes={size === "lg" ? "112px" : size === "md" ? "56px" : "36px"}
          className="object-cover"
        />
        {size !== "sm" && (
          <span
            className={cn(
              "absolute bottom-1 right-1 rounded-md bg-brand-lime font-heading font-bold text-brand-ink shadow",
              s.badge
            )}
          >
            #{jerseyNumber}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center border-2 border-brand-cobalt bg-brand-cobalt font-heading font-bold text-brand-lime shadow-[0_6px_18px_rgba(0,35,102,0.28)]",
        s.box,
        s.text,
        className
      )}
    >
      #{jerseyNumber}
    </div>
  );
}

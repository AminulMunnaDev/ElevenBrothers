import Link from "next/link";

export type MarqueeFixture = {
  id: number;
  date: string;
  time: string;
  opponentName: string;
  opponentZone: string;
  status: string;
  scoreFor: number | null;
  scoreAgainst: number | null;
  result: string | null;
  venueName?: string;
};

const resultBadgeStyle: Record<string, string> = {
  W: "border-emerald-400/40 bg-emerald-500/20 text-emerald-300",
  D: "border-brand-gold/40 bg-brand-gold-dark/30 text-brand-gold-light",
  L: "border-red-400/40 bg-red-500/20 text-red-300",
};

function formatShortDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}

export default function ScoreMarquee({
  fixtures,
}: {
  fixtures: MarqueeFixture[];
}) {
  if (fixtures.length === 0) return null;

  // Duplicate for seamless infinite loop
  const track = [...fixtures, ...fixtures];

  return (
    <section
      aria-label="Live matchday ticker"
      className="marquee-wrapper relative overflow-hidden border-y border-white/10 bg-brand-navy/45 backdrop-blur-md"
    >
      {/* Edge fade masks */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-brand-navy-dark to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-brand-navy-dark to-transparent"
      />

      <div className="animate-score-marquee flex items-center gap-3 py-3">
        {track.map((f, idx) => {
          const isCompleted = f.status === "completed";
          return (
            <Link
              key={`${f.id}-${idx}`}
              href="/fixtures"
              className="group flex shrink-0 items-center gap-3 rounded-full border border-white/10 bg-brand-navy-dark/80 px-4 py-1.5 text-xs transition hover:border-brand-gold/50"
            >
              {isCompleted ? (
                <span
                  className={`rounded-full border px-2 py-0.5 font-heading text-[10px] font-bold uppercase tracking-wider ${
                    resultBadgeStyle[f.result ?? ""] ??
                    "border-white/20 bg-white/10 text-white"
                  }`}
                >
                  FT &middot; {f.result}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-blue-light/40 bg-brand-blue/20 px-2 py-0.5 font-heading text-[10px] font-bold uppercase tracking-wider text-brand-blue-light">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-gold" />
                  NEXT
                </span>
              )}

              <span className="font-heading text-xs font-semibold tracking-wide text-white">
                11 BROTHERS{" "}
                {isCompleted ? (
                  <span className="mx-1 text-brand-gold">
                    {f.scoreFor}&ndash;{f.scoreAgainst}
                  </span>
                ) : (
                  <span className="mx-1 text-white/40">vs</span>
                )}{" "}
                {f.opponentName}
              </span>

              <span className="text-[11px] text-white/45">
                {formatShortDate(f.date)}
                {!isCompleted && ` · ${f.time}`}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

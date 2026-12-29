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
  W: "border-brand-lime-deep/60 bg-brand-lime text-brand-ink",
  D: "border-brand-snow/25 bg-brand-cobalt-bright text-brand-snow",
  L: "border-rose-400/50 bg-rose-500/20 text-rose-200",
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

  const track = [...fixtures, ...fixtures];

  return (
    <section
      aria-label="Live matchday ticker"
      className="marquee-wrapper relative overflow-hidden border-y border-brand-snow-border bg-brand-snow text-brand-ink shadow-md"
    >
      {/* Edge fade masks */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-brand-snow to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-brand-snow to-transparent"
      />

      <div className="animate-score-marquee flex items-center gap-3 py-3">
        {track.map((f, idx) => {
          const isCompleted = f.status === "completed";
          return (
            <Link
              key={`${f.id}-${idx}`}
              href="/fixtures"
              className="group flex shrink-0 items-center gap-3 rounded-full border border-brand-cobalt/20 bg-brand-cobalt-deep px-4 py-1.5 text-xs text-brand-snow shadow-sm transition hover:border-brand-lime"
            >
              {isCompleted ? (
                <span
                  className={`rounded-full border px-2 py-0.5 font-heading text-[10px] font-bold uppercase tracking-wider ${
                    resultBadgeStyle[f.result ?? ""] ??
                    "border-brand-snow/25 bg-brand-cobalt text-brand-snow"
                  }`}
                >
                  FT &middot; {f.result}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-lime/60 bg-brand-lime px-2 py-0.5 font-heading text-[10px] font-bold uppercase tracking-wider text-brand-ink">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-cobalt" />
                  NEXT
                </span>
              )}

              <span className="font-heading text-xs font-semibold tracking-wide text-brand-snow">
                11 BROTHERS{" "}
                {isCompleted ? (
                  <span className="mx-1 text-brand-lime">
                    {f.scoreFor}&ndash;{f.scoreAgainst}
                  </span>
                ) : (
                  <span className="mx-1 text-brand-snow/55">vs</span>
                )}{" "}
                {f.opponentName}
              </span>

              <span className="text-[11px] text-brand-snow/65">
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

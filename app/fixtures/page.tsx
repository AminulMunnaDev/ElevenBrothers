import { Calendar, MapPin } from "lucide-react";
import { db } from "@/db";
import { fixtures, venues } from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import KineticText from "../components/KineticText";
import ScoreMarquee from "../components/ScoreMarquee";
import ScrollReveal from "../components/ScrollReveal";
import SpotlightCard from "../components/SpotlightCard";

export const dynamic = "force-dynamic";

const resultStyle: Record<string, string> = {
  W: "bg-emerald-500/20 text-emerald-300 border-emerald-400/40",
  D: "bg-brand-gold-dark/30 text-brand-gold-light border-brand-gold/40",
  L: "bg-red-500/20 text-red-300 border-red-400/40",
};

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function FixturesPage() {
  const [allFixtures, allVenues] = await Promise.all([
    db.select().from(fixtures),
    db.select().from(venues),
  ]);

  const venueById = new Map(allVenues.map((v) => [v.id, v]));

  const upcoming = allFixtures
    .filter((f) => f.status === "upcoming")
    .sort((a, b) => a.date.localeCompare(b.date));

  const results = allFixtures
    .filter((f) => f.status === "completed")
    .sort((a, b) => b.date.localeCompare(a.date));

  const marqueeFixtures = [...allFixtures]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((f) => ({
      ...f,
      venueName: f.venueId != null ? venueById.get(f.venueId)?.name : undefined,
    }));

  return (
    <>
      <ScoreMarquee fixtures={marqueeFixtures} />

      <main className="mx-auto max-w-5xl px-6 py-14">
        <div>
          <Badge variant="blue">Mohammadpur Zone</Badge>
          <KineticText
            as="h1"
            triggerOnScroll={false}
            className="mt-3 font-heading text-4xl font-bold uppercase text-white sm:text-5xl"
          >
            Fixtures &amp; Results
          </KineticText>
          <p className="mt-3 max-w-xl text-white/60">
            Every Thursday, 9:00 PM &ndash; 10:30 PM. Home matches rotate across
            our Go 7 grounds in Mohammadpur.
          </p>
        </div>

        {/* Upcoming */}
        <section className="mt-12">
          <div className="flex items-center gap-2.5">
            <Calendar className="h-5 w-5 text-brand-gold" />
            <h2 className="font-heading text-2xl font-bold uppercase text-white">
              Upcoming Matches
            </h2>
          </div>

          <ScrollReveal className="mt-5 space-y-4">
            {upcoming.length === 0 && (
              <p className="text-sm text-white/50">
                No upcoming matches scheduled yet.
              </p>
            )}
            {upcoming.map((f) => {
              const venue =
                f.venueId != null ? venueById.get(f.venueId) : undefined;
              return (
                <div key={f.id} data-reveal>
                  <SpotlightCard
                    glowColor="blue"
                    className="p-5 sm:p-6"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex w-16 shrink-0 flex-col items-center rounded-xl border border-brand-gold/35 bg-brand-navy-dark/90 py-2.5 text-white shadow-[0_0_20px_rgba(245,166,35,0.16)]">
                          <span className="font-heading text-[11px] uppercase tracking-widest text-brand-gold">
                            {new Date(f.date).toLocaleDateString("en-GB", {
                              month: "short",
                            })}
                          </span>
                          <span className="font-heading text-2xl font-bold leading-tight">
                            {new Date(f.date).getDate()}
                          </span>
                        </div>
                        <div>
                          <p className="font-heading text-xl font-bold text-white">
                            Mohammadpur vs{" "}
                            <span className="text-brand-gold-light">
                              {f.opponentName}
                            </span>
                          </p>
                          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-white/55">
                            <span>
                              {formatDate(f.date)} &middot; {f.time}
                            </span>
                            {venue && (
                              <span className="inline-flex items-center gap-1 text-brand-blue-light">
                                <MapPin className="h-3.5 w-3.5" />
                                {venue.name}
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                      <Badge variant="blue" className="w-fit">
                        vs {f.opponentZone}
                      </Badge>
                    </div>
                  </SpotlightCard>
                </div>
              );
            })}
          </ScrollReveal>
        </section>

        {/* Results */}
        <section className="mt-14">
          <h2 className="font-heading text-2xl font-bold uppercase text-white">
            Recent Results
          </h2>

          <ScrollReveal className="mt-5">
            <div data-reveal>
              <SpotlightCard glowColor="gold" className="divide-y divide-white/10">
                {results.map((f) => {
                  const venue =
                    f.venueId != null ? venueById.get(f.venueId) : undefined;
                  return (
                    <div
                      key={f.id}
                      className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-white/[0.03] sm:px-6"
                    >
                      <div>
                        <p className="font-heading text-lg font-semibold text-white">
                          Mohammadpur vs {f.opponentName}
                        </p>
                        <p className="text-xs text-white/50">
                          {formatDate(f.date)}
                          {venue && <> &middot; {venue.name}</>}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-heading text-xl font-bold text-white">
                          {f.scoreFor} &ndash; {f.scoreAgainst}
                        </span>
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-full border font-heading text-xs font-bold ${
                            resultStyle[f.result ?? ""] ??
                            "border-white/20 bg-brand-navy text-white"
                          }`}
                        >
                          {f.result}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </SpotlightCard>
            </div>
          </ScrollReveal>
        </section>
      </main>
    </>
  );
}

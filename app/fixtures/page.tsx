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
  W: "bg-brand-lime text-brand-ink border-brand-lime-deep/60",
  D: "bg-brand-snow-soft text-brand-cobalt border-brand-cobalt/35",
  L: "bg-rose-500/15 text-rose-600 border-rose-500/35",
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
          <Badge variant="default">Mohammadpur Zone</Badge>
          <KineticText
            as="h1"
            triggerOnScroll={false}
            className="mt-3 font-heading text-4xl font-bold uppercase text-brand-snow sm:text-5xl"
          >
            Fixtures &amp; Results
          </KineticText>
          <p className="mt-3 max-w-xl text-brand-snow/75">
            Every Thursday, 9:00 PM &ndash; 10:30 PM. Home matches rotate across
            our Go 7 grounds in Mohammadpur.
          </p>
        </div>

        {/* Upcoming — Snow White cards with Cobalt date badges */}
        <section className="mt-12">
          <div className="flex items-center gap-2.5">
            <Calendar className="h-5 w-5 text-brand-lime" />
            <h2 className="font-heading text-2xl font-bold uppercase text-brand-snow">
              Upcoming Matches
            </h2>
          </div>

          <ScrollReveal className="mt-5 space-y-4">
            {upcoming.length === 0 && (
              <p className="text-sm text-brand-snow/70">
                No upcoming matches scheduled yet.
              </p>
            )}
            {upcoming.map((f) => {
              const venue =
                f.venueId != null ? venueById.get(f.venueId) : undefined;
              return (
                <div key={f.id} data-reveal>
                  <SpotlightCard
                    surface="snow"
                    glowColor="lime"
                    className="p-5 sm:p-6"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex w-16 shrink-0 flex-col items-center rounded-xl bg-brand-cobalt-deep py-2.5 text-brand-snow shadow-md">
                          <span className="font-heading text-[11px] uppercase tracking-widest text-brand-lime">
                            {new Date(f.date).toLocaleDateString("en-GB", {
                              month: "short",
                            })}
                          </span>
                          <span className="font-heading text-2xl font-bold leading-tight">
                            {new Date(f.date).getDate()}
                          </span>
                        </div>
                        <div>
                          <p className="font-heading text-xl font-bold text-brand-ink">
                            Mohammadpur vs{" "}
                            <span className="text-brand-cobalt">
                              {f.opponentName}
                            </span>
                          </p>
                          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-brand-ink-muted">
                            <span>
                              {formatDate(f.date)} &middot; {f.time}
                            </span>
                            {venue && (
                              <span className="inline-flex items-center gap-1 font-semibold text-brand-cobalt">
                                <MapPin className="h-3.5 w-3.5" />
                                {venue.name}
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                      <Badge variant="cobalt" className="w-fit">
                        vs {f.opponentZone}
                      </Badge>
                    </div>
                  </SpotlightCard>
                </div>
              );
            })}
          </ScrollReveal>
        </section>

        {/* Results — Snow White results ledger */}
        <section className="mt-14">
          <h2 className="font-heading text-2xl font-bold uppercase text-brand-snow">
            Recent Results
          </h2>

          <ScrollReveal className="mt-5">
            <div data-reveal>
              <SpotlightCard
                surface="snow"
                glowColor="cobalt"
                className="divide-y divide-brand-snow-border"
              >
                {results.map((f) => {
                  const venue =
                    f.venueId != null ? venueById.get(f.venueId) : undefined;
                  return (
                    <div
                      key={f.id}
                      className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-brand-snow-soft sm:px-6"
                    >
                      <div>
                        <p className="font-heading text-lg font-bold text-brand-ink">
                          Mohammadpur vs {f.opponentName}
                        </p>
                        <p className="text-xs text-brand-ink-muted">
                          {formatDate(f.date)}
                          {venue && <> &middot; {venue.name}</>}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-heading text-xl font-bold text-brand-cobalt">
                          {f.scoreFor} &ndash; {f.scoreAgainst}
                        </span>
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-full border font-heading text-xs font-bold ${
                            resultStyle[f.result ?? ""] ??
                            "border-brand-snow-border bg-brand-snow-soft text-brand-ink"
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

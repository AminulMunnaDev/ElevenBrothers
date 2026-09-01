import fixtures from "../../data/fixtures.json";
import venues from "../../data/venues.json";
import BackButton from "../components/BackButton";

const resultStyle: Record<string, string> = {
  W: "bg-emerald-600",
  D: "bg-brand-gold-dark",
  L: "bg-red-600",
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

export default function FixturesPage() {
  const upcoming = fixtures
    .filter((f) => f.status === "upcoming")
    .sort((a, b) => a.date.localeCompare(b.date));

  const results = fixtures
    .filter((f) => f.status === "completed")
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <BackButton href="/" label="Back to Home" />

      <p className="mt-6 font-heading text-sm font-semibold uppercase tracking-widest text-brand-blue">
        Mohammadpur Zone
      </p>
      <h1 className="mt-2 font-heading text-4xl font-bold text-brand-navy-dark">
        Fixtures &amp; Results
      </h1>
      <p className="mt-3 max-w-xl text-brand-navy-dark/60">
        Every Thursday, 9:00 PM &ndash; 10:30 PM. Home matches rotate across
        our Go 7 grounds in Mohammadpur.
      </p>

      {/* Upcoming */}
      <section className="mt-12">
        <h2 className="font-heading text-xl font-bold text-brand-navy-dark">
          Upcoming Matches
        </h2>

        <div className="mt-5 space-y-4">
          {upcoming.length === 0 && (
            <p className="text-sm text-brand-navy-dark/50">
              No upcoming matches scheduled yet.
            </p>
          )}
          {upcoming.map((f) => {
            const venue = venues.find((v) => v.id === f.venueId);
            return (
              <div
                key={f.id}
                className="flex flex-col gap-4 rounded-sm border border-brand-navy/10 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="flex w-16 shrink-0 flex-col items-center rounded-sm bg-brand-navy py-2 text-white">
                    <span className="font-heading text-xs uppercase tracking-wider text-brand-gold">
                      {new Date(f.date).toLocaleDateString("en-GB", { month: "short" })}
                    </span>
                    <span className="font-heading text-2xl font-bold">
                      {new Date(f.date).getDate()}
                    </span>
                  </div>
                  <div>
                    <p className="font-heading text-lg font-bold text-brand-navy-dark">
                      Mohammadpur vs {f.opponentName}
                    </p>
                    <p className="text-sm text-brand-navy-dark/50">
                      {formatDate(f.date)} &middot; {f.time}
                      {venue && <> &middot; {venue.name}</>}
                    </p>
                  </div>
                </div>
                <span className="w-fit rounded-sm bg-brand-blue/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-brand-blue">
                  vs {f.opponentZone}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Results */}
      <section className="mt-14">
        <h2 className="font-heading text-xl font-bold text-brand-navy-dark">
          Recent Results
        </h2>

        <div className="mt-5 divide-y divide-brand-navy/10 rounded-sm border border-brand-navy/10 bg-white">
          {results.map((f) => {
            const venue = venues.find((v) => v.id === f.venueId);
            return (
              <div
                key={f.id}
                className="flex items-center justify-between gap-4 px-5 py-4"
              >
                <div>
                  <p className="font-heading font-semibold text-brand-navy-dark">
                    Mohammadpur vs {f.opponentName}
                  </p>
                  <p className="text-xs text-brand-navy-dark/50">
                    {formatDate(f.date)}
                    {venue && <> &middot; {venue.name}</>}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-heading text-lg font-bold text-brand-navy-dark">
                    {f.scoreFor} &ndash; {f.scoreAgainst}
                  </span>
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full font-heading text-xs font-bold text-white ${
                      resultStyle[f.result ?? ""] ?? "bg-brand-navy"
                    }`}
                  >
                    {f.result}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
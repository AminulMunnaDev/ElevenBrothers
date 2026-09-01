import team from "../../data/team.json";
import venues from "../../data/venues.json";
import BackButton from "../components/BackButton";

export default function SquadOverviewPage() {
  const homeVenue = venues.find((v) => v.id === team.homeVenueId);
  const { stats } = team;
  const winPct = Math.round((stats.wins / stats.matchesPlayed) * 100);
  const goalDiff = stats.goalsFor - stats.goalsAgainst;

  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <BackButton href="/" label="Back to Home" />
      <p className="mt-6 font-heading text-sm font-semibold uppercase tracking-widest text-brand-blue">
        {team.zone} Zone
      </p>
      <h1 className="mt-2 font-heading text-4xl font-bold text-brand-navy-dark">
        {team.name}
      </h1>
      <p className="mt-3 max-w-xl text-brand-navy-dark/60">
        Founded {team.founded} &middot; Plays {team.playSchedule}
        {homeVenue && <> at {homeVenue.name}</>}
      </p>

      {/* Season record */}
      <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <RecordCard label="Matches" value={stats.matchesPlayed} />
        <RecordCard label="Win Rate" value={`${winPct}%`} highlight />
        <RecordCard
          label="Record (W-D-L)"
          value={`${stats.wins}-${stats.draws}-${stats.losses}`}
        />
        <RecordCard
          label="Goal Difference"
          value={goalDiff >= 0 ? `+${goalDiff}` : goalDiff}
          highlight
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <RecordCard label="Goals For" value={stats.goalsFor} />
        <RecordCard label="Goals Against" value={stats.goalsAgainst} />
      </div>

      {/* Rival zones */}
      <div className="mt-12">
        <h2 className="font-heading text-xl font-bold text-brand-navy-dark">
          Head-to-Head by Zone
        </h2>
        <p className="mt-1 text-sm text-brand-navy-dark/50">
          Results against squads from other areas of Dhaka and beyond.
        </p>

        <div className="mt-5 divide-y divide-brand-navy/10 rounded-sm border border-brand-navy/10 bg-white">
          {team.rivalZones.map((r) => (
            <div
              key={r.zone}
              className="flex items-center justify-between px-5 py-4"
            >
              <div>
                <p className="font-heading font-semibold text-brand-navy-dark">
                  vs {r.zone}
                </p>
                <p className="text-xs text-brand-navy-dark/50">
                  {r.matchesPlayed} matches played
                </p>
              </div>
              <span className="rounded-sm bg-brand-navy px-3 py-1 font-heading text-sm font-bold text-brand-gold">
                {r.record}
              </span>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

function RecordCard({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string | number;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-sm border border-brand-navy/10 bg-white p-4">
      <p className="text-xs uppercase tracking-wider text-brand-navy-dark/50">{label}</p>
      <p
        className={`mt-1 font-heading text-2xl font-bold ${
          highlight ? "text-brand-blue" : "text-brand-navy-dark"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
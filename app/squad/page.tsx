import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { teams, venues } from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import KineticText from "../components/KineticText";
import ScrollReveal from "../components/ScrollReveal";
import SpotlightCard from "../components/SpotlightCard";
import SquadZoneRadar from "../components/SquadZoneRadar";

export const dynamic = "force-dynamic";

export default async function SquadOverviewPage() {
  const [team] = await db.select().from(teams).limit(1);
  if (!team) return notFound();

  const homeVenue =
    team.homeVenueId != null
      ? (
          await db
            .select()
            .from(venues)
            .where(eq(venues.id, team.homeVenueId))
            .limit(1)
        )[0]
      : undefined;

  const { stats } = team;
  const winPct =
    stats.matchesPlayed > 0
      ? Math.round((stats.wins / stats.matchesPlayed) * 100)
      : 0;
  const goalDiff = stats.goalsFor - stats.goalsAgainst;

  return (
    <main className="mx-auto max-w-6xl px-6 py-14">
      <div>
        <Badge variant="blue">{team.zone} Zone</Badge>
        <KineticText
          as="h1"
          triggerOnScroll={false}
          className="mt-3 font-heading text-4xl font-bold uppercase text-white sm:text-5xl"
        >
          {team.name}
        </KineticText>
        <p className="mt-3 max-w-xl text-white/60">
          Founded {team.founded} &middot; Plays {team.playSchedule}
          {homeVenue && <> at {homeVenue.name}</>}
        </p>
      </div>

      {/* Season record bento */}
      <ScrollReveal className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <div data-reveal>
          <RecordCard label="Matches" value={stats.matchesPlayed} />
        </div>
        <div data-reveal>
          <RecordCard label="Win Rate" value={`${winPct}%`} tone="gold" />
        </div>
        <div data-reveal>
          <RecordCard
            label="Record (W-D-L)"
            value={`${stats.wins}-${stats.draws}-${stats.losses}`}
          />
        </div>
        <div data-reveal>
          <RecordCard
            label="Goal Diff"
            value={goalDiff >= 0 ? `+${goalDiff}` : goalDiff}
            tone="blue"
          />
        </div>
        <div data-reveal>
          <RecordCard label="Goals For" value={stats.goalsFor} tone="gold" />
        </div>
        <div data-reveal>
          <RecordCard label="Goals Against" value={stats.goalsAgainst} />
        </div>
      </ScrollReveal>

      {/* Radar + Head-to-Head Bento */}
      <ScrollReveal className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div data-reveal className="lg:col-span-5">
          <SpotlightCard glowColor="blue" className="h-full p-6">
            <Badge variant="blue">Zone Dominance</Badge>
            <h2 className="mt-3 font-heading text-2xl font-bold uppercase text-white">
              Win-Rate Radar
            </h2>
            <p className="mt-1 text-xs text-white/50">
              Hover any zone vertex to inspect exact W-D-L record.
            </p>
            <div className="mt-4">
              <SquadZoneRadar rivalZones={team.rivalZones} />
            </div>
          </SpotlightCard>
        </div>

        <div data-reveal className="lg:col-span-7">
          <SpotlightCard glowColor="gold" className="h-full p-6">
            <Badge variant="default">Inter-Zone Rivalry</Badge>
            <h2 className="mt-3 font-heading text-2xl font-bold uppercase text-white">
              Head-to-Head by Zone
            </h2>
            <p className="mt-1 text-sm text-white/55">
              Results against squads from other areas of Dhaka and beyond.
            </p>

            <div className="mt-6 divide-y divide-white/10 rounded-xl border border-white/10 bg-brand-navy-dark/65">
              {team.rivalZones.map((r) => (
                <div
                  key={r.zone}
                  className="flex items-center justify-between px-5 py-4 transition hover:bg-white/[0.03]"
                >
                  <div>
                    <p className="font-heading text-lg font-semibold text-white">
                      vs {r.zone}
                    </p>
                    <p className="text-xs text-white/50">
                      {r.matchesPlayed} matches played
                    </p>
                  </div>
                  <span className="rounded-lg border border-brand-gold/35 bg-brand-navy px-3.5 py-1.5 font-heading text-sm font-bold tracking-wider text-brand-gold">
                    {r.record}
                  </span>
                </div>
              ))}
            </div>
          </SpotlightCard>
        </div>
      </ScrollReveal>
    </main>
  );
}

function RecordCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: string | number;
  tone?: "gold" | "blue";
}) {
  return (
    <SpotlightCard
      glowColor={tone === "blue" ? "blue" : "gold"}
      className="p-4"
    >
      <p className="text-[11px] uppercase tracking-wider text-white/50">
        {label}
      </p>
      <p
        className={`mt-1.5 font-heading text-2xl font-bold sm:text-3xl ${
          tone === "gold"
            ? "text-brand-gold"
            : tone === "blue"
            ? "text-brand-blue-light"
            : "text-white"
        }`}
      >
        {value}
      </p>
    </SpotlightCard>
  );
}

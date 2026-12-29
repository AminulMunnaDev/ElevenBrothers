import { eq, inArray } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Crown, Shield } from "lucide-react";
import { db } from "@/db";
import { players, teams, venues } from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import KineticText from "../components/KineticText";
import JerseyShowcase from "../components/JerseyShowcase";
import PlayerAvatar from "../components/PlayerAvatar";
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

  const leaderIds = [team.captainPlayerId, team.viceCaptainPlayerId].filter(
    (id): id is number => id != null
  );
  const leaderRows =
    leaderIds.length > 0
      ? await db.select().from(players).where(inArray(players.id, leaderIds))
      : [];
  const captain = leaderRows.find((p) => p.id === team.captainPlayerId) ?? null;
  const viceCaptain =
    leaderRows.find((p) => p.id === team.viceCaptainPlayerId) ?? null;

  const { stats } = team;
  const winPct =
    stats.matchesPlayed > 0
      ? Math.round((stats.wins / stats.matchesPlayed) * 100)
      : 0;
  const goalDiff = stats.goalsFor - stats.goalsAgainst;

  return (
    <main className="mx-auto max-w-6xl px-6 py-14">
      <div>
        <Badge variant="default">{team.zone} Zone</Badge>
        <KineticText
          as="h1"
          triggerOnScroll={false}
          className="mt-3 font-heading text-4xl font-bold uppercase text-brand-snow sm:text-5xl"
        >
          {team.name}
        </KineticText>
        <p className="mt-3 max-w-xl text-brand-snow/75">
          Founded {team.founded} &middot; Plays {team.playSchedule}
          {homeVenue && <> at {homeVenue.name}</>}
        </p>
      </div>

      {/* Season record bento — Snow White KPI cards with Solar Gold highlight */}
      <ScrollReveal className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <div data-reveal>
          <RecordCard label="Matches" value={stats.matchesPlayed} />
        </div>
        <div data-reveal>
          <RecordCard label="Win Rate" value={`${winPct}%`} tone="lime" />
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
            tone="cobalt"
          />
        </div>
        <div data-reveal>
          <RecordCard label="Goals For" value={stats.goalsFor} tone="cobalt" />
        </div>
        <div data-reveal>
          <RecordCard label="Goals Against" value={stats.goalsAgainst} />
        </div>
      </ScrollReveal>

      {/* Team Leadership: Captain & Vice Captain */}
      {(captain || viceCaptain) && (
        <section className="mt-10">
          <div className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-brand-lime" />
            <h2 className="font-heading text-2xl font-bold uppercase text-brand-snow">
              {team.zone} Zone Leadership
            </h2>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {captain && (
              <Link href={`/players/${captain.id}`} className="block group">
                <SpotlightCard
                  surface="snow"
                  glowColor="lime"
                  className="p-5 transition group-hover:border-brand-lime"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-4">
                      <PlayerAvatar
                        photo={captain.photo}
                        fullName={captain.fullName}
                        jerseyNumber={captain.jerseyNumber}
                        size="md"
                      />
                      <div>
                        <Badge variant="default">
                          <Crown className="h-3 w-3" />
                          Captain (C)
                        </Badge>
                        <h3 className="mt-1.5 font-heading text-2xl font-bold text-brand-ink group-hover:text-brand-cobalt">
                          {captain.fullName}
                        </h3>
                        <p className="text-xs text-brand-ink-muted">
                          #{captain.jerseyNumber} &middot; {captain.position}
                        </p>
                      </div>
                    </div>
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-lime font-heading text-xl font-bold text-brand-ink shadow">
                      C
                    </span>
                  </div>
                </SpotlightCard>
              </Link>
            )}

            {viceCaptain && (
              <Link href={`/players/${viceCaptain.id}`} className="block group">
                <SpotlightCard
                  surface="snow"
                  glowColor="cobalt"
                  className="p-5 transition group-hover:border-brand-cobalt"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-4">
                      <PlayerAvatar
                        photo={viceCaptain.photo}
                        fullName={viceCaptain.fullName}
                        jerseyNumber={viceCaptain.jerseyNumber}
                        size="md"
                      />
                      <div>
                        <Badge variant="cobalt">
                          <Shield className="h-3 w-3" />
                          Vice Captain (VC)
                        </Badge>
                        <h3 className="mt-1.5 font-heading text-2xl font-bold text-brand-ink group-hover:text-brand-cobalt">
                          {viceCaptain.fullName}
                        </h3>
                        <p className="text-xs text-brand-ink-muted">
                          #{viceCaptain.jerseyNumber} &middot;{" "}
                          {viceCaptain.position}
                        </p>
                      </div>
                    </div>
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-cobalt-deep font-heading text-lg font-bold text-brand-lime shadow">
                      VC
                    </span>
                  </div>
                </SpotlightCard>
              </Link>
            )}
          </div>
        </section>
      )}

      {/* Radar (Cobalt) + Head-to-Head (Snow White) Bento */}
      <ScrollReveal className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div data-reveal className="lg:col-span-5">
          <SpotlightCard surface="cobalt" glowColor="lime" className="h-full p-6">
            <Badge variant="limeOutline">Zone Dominance</Badge>
            <h2 className="mt-3 font-heading text-2xl font-bold uppercase text-brand-snow">
              Win-Rate Radar
            </h2>
            <p className="mt-1 text-xs text-brand-snow/70">
              Hover any zone vertex to inspect exact W-D-L record.
            </p>
            <div className="mt-4">
              <SquadZoneRadar rivalZones={team.rivalZones} />
            </div>
          </SpotlightCard>
        </div>

        <div data-reveal className="lg:col-span-7">
          <SpotlightCard surface="snow" glowColor="cobalt" className="h-full p-6">
            <Badge variant="cobalt">Inter-Zone Rivalry</Badge>
            <h2 className="mt-3 font-heading text-2xl font-bold uppercase text-brand-ink">
              Head-to-Head by Zone
            </h2>
            <p className="mt-1 text-sm text-brand-ink-muted">
              Results against squads from other areas of Dhaka and beyond.
            </p>

            <div className="mt-6 divide-y divide-brand-snow-border rounded-xl border border-brand-snow-border bg-white">
              {team.rivalZones.map((r) => (
                <div
                  key={r.zone}
                  className="flex items-center justify-between px-5 py-4 transition hover:bg-brand-snow-soft"
                >
                  <div>
                    <p className="font-heading text-lg font-bold text-brand-ink">
                      vs {r.zone}
                    </p>
                    <p className="text-xs text-brand-ink-muted">
                      {r.matchesPlayed} matches played
                    </p>
                  </div>
                  <span className="rounded-lg bg-brand-cobalt-deep px-3.5 py-1.5 font-heading text-sm font-bold tracking-wider text-brand-lime">
                    {r.record}
                  </span>
                </div>
              ))}
            </div>
          </SpotlightCard>
        </div>
      </ScrollReveal>
      {/* Official Mohammadpur Zone Kits */}
      <section className="mt-14">
        <div>
          <Badge variant="default">Official Matchday Kits</Badge>
          <h2 className="mt-3 font-heading text-3xl font-bold uppercase text-brand-snow">
            Mohammadpur Zone Jerseys
          </h2>
          <p className="mt-1.5 max-w-xl text-sm text-brand-snow/75">
            Home &amp; Away matchday strips worn by the {team.name}. Click either
            kit to inspect front, back, and shorts up close.
          </p>
        </div>

        <JerseyShowcase compact />
      </section>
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
  tone?: "lime" | "cobalt";
}) {
  if (tone === "lime") {
    return (
      <div className="rounded-2xl border-2 border-brand-lime bg-brand-lime p-4 text-brand-ink shadow-[0_14px_34px_rgba(245,184,46,0.28)]">
        <p className="text-[11px] font-bold uppercase tracking-wider text-brand-cobalt-deep">
          {label}
        </p>
        <p className="mt-1.5 font-heading text-2xl font-bold text-brand-ink sm:text-3xl">
          {value}
        </p>
      </div>
    );
  }

  return (
    <SpotlightCard surface="snow" glowColor="cobalt" className="p-4">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-ink-muted">
        {label}
      </p>
      <p
        className={`mt-1.5 font-heading text-2xl font-bold sm:text-3xl ${
          tone === "cobalt" ? "text-brand-cobalt" : "text-brand-ink"
        }`}
      >
        {value}
      </p>
    </SpotlightCard>
  );
}

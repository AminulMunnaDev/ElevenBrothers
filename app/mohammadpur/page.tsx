import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, MapPin, Shield, Trophy, Users } from "lucide-react";
import { db } from "@/db";
import { fixtures, players, teams, venues } from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import KineticText from "../components/KineticText";
import HeroKitShowcase from "../components/HeroKitShowcase";
import JerseyShowcase from "../components/JerseyShowcase";
import ScoreMarquee from "../components/ScoreMarquee";
import ScrollReveal from "../components/ScrollReveal";
import SpotlightCard from "../components/SpotlightCard";
import TiltPlayerCard from "../components/TiltPlayerCard";

export const dynamic = "force-dynamic";

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function MohammadpurHomePage() {
  const [allFixtures, allVenues, allPlayers, teamRows] = await Promise.all([
    db.select().from(fixtures),
    db.select().from(venues),
    db.select().from(players),
    db.select().from(teams).limit(1),
  ]);

  const team = teamRows[0];
  const venueById = new Map(allVenues.map((v) => [v.id, v]));

  const marqueeFixtures = [...allFixtures]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((f) => ({
      ...f,
      venueName: f.venueId != null ? venueById.get(f.venueId)?.name : undefined,
    }));

  const nextMatch = allFixtures
    .filter((f) => f.status === "upcoming")
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  const nextVenue =
    nextMatch?.venueId != null ? venueById.get(nextMatch.venueId) : undefined;

  const featuredPlayers = [...allPlayers]
    .sort(
      (a, b) =>
        b.statsLifetime.goals +
        b.statsLifetime.assists -
        (a.statsLifetime.goals + a.statsLifetime.assists)
    )
    .slice(0, 4)
    .map((p) => ({
      ...p,
      leadershipRole:
        team?.captainPlayerId === p.id
          ? ("captain" as const)
          : team?.viceCaptainPlayerId === p.id
          ? ("vice_captain" as const)
          : null,
    }));

  const winPct =
    team && team.stats.matchesPlayed > 0
      ? Math.round((team.stats.wins / team.stats.matchesPlayed) * 100)
      : 0;

  return (
    <>
      <main className="relative overflow-hidden">
        {/* Hero — 60% Cobalt Blue Canvas, Snow White Emblem & Type, Solar Gold Accents */}
        <section className="relative overflow-hidden">
          <span
            aria-hidden
            className="pointer-events-none absolute -right-12 top-1/2 -translate-y-1/2 select-none font-heading text-[26rem] font-bold leading-none text-brand-snow/[0.04]"
          >
            11
          </span>

          <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-6 py-14 lg:grid-cols-2 lg:gap-12 lg:py-20">
            {/* Left content */}
            <div className="flex w-full min-w-0 flex-col items-center text-center lg:items-start lg:text-left">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-brand-snow-border bg-brand-snow p-1.5 shadow-lg">
                  <Image
                    src="/logo.png"
                    alt="11 Brothers FC crest"
                    width={42}
                    height={42}
                    priority
                  />
                </div>
                <Badge variant="default">Mohammadpur Zone &middot; Est. 2024</Badge>
              </div>

              <KineticText
                as="h1"
                triggerOnScroll={false}
                splitBy="words"
                className="font-heading text-5xl font-bold uppercase leading-[1.02] tracking-wide text-brand-snow sm:text-6xl lg:text-7xl"
              >
                Eleven Brothers,{" "}
                <span className="text-brand-lime">One Badge</span>
              </KineticText>

              <p className="mt-6 max-w-xl text-balance text-base leading-relaxed text-brand-snow/80 sm:text-lg">
                Built on the pitch and off it — 11 Brothers FC is a football
                club rooted in loyalty, discipline, and the belief that every
                player stands stronger beside his brothers.
              </p>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
                <Link
                  href="/tournaments"
                  className="inline-flex h-12 items-center gap-2 rounded-lg bg-brand-lime px-7 font-bold text-brand-ink shadow-[0_0_28px_rgba(245,184,46,0.4)] transition hover:bg-brand-lime-bright hover:shadow-[0_0_38px_rgba(245,184,46,0.58)]"
                >
                  Tournaments
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/weekly"
                  className="inline-flex h-12 items-center gap-2 rounded-lg border-2 border-brand-snow bg-brand-snow px-7 font-bold text-brand-cobalt shadow-md transition hover:bg-brand-snow-soft"
                >
                  Weekly 8v8
                </Link>
              </div>
            </div>

            {/* Right interactive Official Matchday Kit & Telemetry Showcase */}
            <div className="w-full min-w-0">
              <HeroKitShowcase
                winPct={winPct}
                playerCount={allPlayers.length}
                matchesPlayed={team?.stats.matchesPlayed ?? 0}
              />
            </div>
          </div>

          {/* Solar Gold pitch divider */}
          <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-brand-lime to-transparent" />
        </section>

        {/* Snow White Infinite Live-Score Marquee */}
        <ScoreMarquee fixtures={marqueeFixtures} />

        {/* Bento Overview Grid — Balanced Cobalt Blue (60%) + Snow White (30%) + Solar Gold (10%) */}
        <section className="mx-auto max-w-6xl px-6 py-20">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-heading text-xs font-semibold uppercase tracking-[0.22em] text-brand-lime">
                Club Command Center
              </p>
              <KineticText
                as="h2"
                className="mt-2 font-heading text-3xl font-bold uppercase text-brand-snow sm:text-4xl"
              >
                Built for Matchday Nights
              </KineticText>
            </div>
            <Link
              href="/squad"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-lime transition hover:text-brand-lime-bright"
            >
              Full Squad Stats
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <ScrollReveal className="grid grid-cols-1 gap-5 md:grid-cols-12">
            {/* Key Club Metrics Strip Bento */}
            <div data-reveal className="md:col-span-7">
              <SpotlightCard surface="cobalt" glowColor="lime" className="h-full p-7">
                <div className="flex items-center justify-between">
                  <Badge variant="default">Club Identity</Badge>
                  <Trophy className="h-5 w-5 text-brand-lime" />
                </div>
                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div className="rounded-xl border border-brand-snow-border bg-brand-snow p-4 text-center text-brand-ink">
                    <p className="font-heading text-3xl font-bold text-brand-cobalt">
                      {team?.founded ?? 2024}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-brand-ink-muted">
                      Founded
                    </p>
                  </div>
                  <div className="rounded-xl border border-brand-snow-border bg-brand-snow p-4 text-center text-brand-ink">
                    <p className="font-heading text-3xl font-bold text-brand-cobalt">
                      11
                    </p>
                    <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-brand-ink-muted">
                      Founders
                    </p>
                  </div>
                  <div className="rounded-xl border border-brand-snow-border bg-brand-snow p-4 text-center text-brand-ink">
                    <p className="font-heading text-3xl font-bold text-brand-cobalt">
                      {allPlayers.length}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold uppercase tracking-wider text-brand-ink-muted">
                      Players
                    </p>
                  </div>
                  <div className="rounded-xl border border-brand-lime/70 bg-brand-lime p-4 text-center text-brand-ink">
                    <p className="font-heading text-3xl font-bold text-brand-ink">
                      {winPct}%
                    </p>
                    <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-brand-cobalt-deep">
                      Win Rate
                    </p>
                  </div>
                </div>
                {team && (
                  <p className="mt-5 text-xs text-brand-snow/75">
                    Season record:{" "}
                    <span className="font-semibold text-brand-lime">
                      {team.stats.wins}W &ndash; {team.stats.draws}D &ndash;{" "}
                      {team.stats.losses}L
                    </span>{" "}
                    &middot; {team.stats.goalsFor} goals scored across{" "}
                    {team.stats.matchesPlayed} matches.
                  </p>
                )}
              </SpotlightCard>
            </div>

            {/* Next Fixture Card */}
            <div data-reveal className="md:col-span-5">
              <SpotlightCard surface="snow" glowColor="cobalt" className="h-full p-7">
                <div className="flex items-center justify-between">
                  <Badge variant="cobalt">Next Matchday</Badge>
                  <Calendar className="h-5 w-5 text-brand-cobalt" />
                </div>
                {nextMatch ? (
                  <div className="mt-6 flex h-[calc(100%-3rem)] flex-col justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-brand-ink-muted">
                        vs {nextMatch.opponentZone} Zone
                      </p>
                      <h3 className="mt-1 font-heading text-2xl font-bold text-brand-ink">
                        Mohammadpur vs{" "}
                        <span className="text-brand-cobalt">
                          {nextMatch.opponentName}
                        </span>
                      </h3>
                      <p className="mt-2 text-sm text-brand-ink-muted">
                        {formatDate(nextMatch.date)} &middot; {nextMatch.time}
                      </p>
                      {nextVenue && (
                        <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-brand-snow-soft px-2.5 py-1 text-xs font-semibold text-brand-cobalt">
                          <MapPin className="h-3.5 w-3.5" />
                          {nextVenue.name}
                        </p>
                      )}
                    </div>
                    <Link
                      href="/fixtures"
                      className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-cobalt transition hover:text-brand-cobalt-bright"
                    >
                      View all fixtures
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ) : (
                  <p className="mt-6 text-sm text-brand-ink-muted">
                    No upcoming matches scheduled yet.
                  </p>
                )}
              </SpotlightCard>
            </div>

            {/* Our Story Bento */}
            <div data-reveal id="about" className="scroll-mt-24 md:col-span-8">
              <SpotlightCard surface="snow" glowColor="lime" className="h-full p-7 sm:p-9">
                <div className="grid grid-cols-1 items-center gap-8 sm:grid-cols-12">
                  <div className="sm:col-span-8">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-brand-cobalt" />
                      <p className="font-heading text-xs font-semibold uppercase tracking-[0.22em] text-brand-cobalt">
                        Our Story
                      </p>
                    </div>
                    <h2 className="mt-3 font-heading text-3xl font-bold text-brand-ink sm:text-4xl">
                      More than a team
                    </h2>
                    <p className="mt-4 leading-relaxed text-brand-ink-muted">
                      11 Brothers FC started as a group of friends who treated
                      the pitch like family. Today that same spirit runs through
                      every training session, every matchday, and every player
                      who wears the crest — a shield built on trust, and a star
                      earned through effort.
                    </p>
                  </div>
                  <div className="flex justify-center sm:col-span-4">
                    <div className="relative flex h-40 w-40 items-center justify-center rounded-2xl border-2 border-brand-cobalt/25 bg-brand-cobalt-deep p-4 shadow-lg">
                      <Image
                        src="/logo.png"
                        alt="11 Brothers FC crest"
                        width={128}
                        height={128}
                      />
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            </div>

            {/* Home Ground Bento */}
            <div data-reveal className="md:col-span-4">
              <SpotlightCard surface="cobalt" glowColor="lime" className="h-full p-7">
                <div className="flex items-center justify-between">
                  <Badge variant="limeOutline">{allVenues.length} Home Grounds</Badge>
                  <MapPin className="h-5 w-5 text-brand-lime" />
                </div>
                <h3 className="mt-5 font-heading text-2xl font-bold text-brand-snow">
                  Go 7 Turf, Mohammadpur
                </h3>
                <p className="mt-2 text-sm text-brand-snow/75">
                  Every Thursday, 9:00 PM &ndash; 10:30 PM under the lights at
                  40 Feet Road, Mohammadpur.
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {allVenues.map((v) => (
                    <span
                      key={v.id}
                      className="rounded-md border border-brand-snow/20 bg-brand-cobalt-deep/75 px-2.5 py-1 text-xs font-medium text-brand-snow"
                    >
                      {v.area}
                    </span>
                  ))}
                </div>
                <Link
                  href="/venues"
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-lime transition hover:text-brand-lime-bright"
                >
                  Explore venues
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </SpotlightCard>
            </div>
          </ScrollReveal>
        </section>

        {/* Official Matchday Kits — Mohammadpur Zone */}
        <section className="mx-auto max-w-6xl px-6 pb-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-heading text-xs font-semibold uppercase tracking-[0.22em] text-brand-lime">
                Official Matchday Kits
              </p>
              <KineticText
                as="h2"
                className="mt-2 font-heading text-3xl font-bold uppercase text-brand-snow sm:text-4xl"
              >
                Mohammadpur Zone Jerseys
              </KineticText>
            </div>
            <Link
              href="/account"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-lime transition hover:text-brand-lime-bright"
            >
              Register &amp; Wear the Crest
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <JerseyShowcase />
        </section>

        {/* Featured 3D Tilt Player Cards */}
        <section className="border-t border-brand-snow/15 bg-brand-cobalt-deep/65 py-20">
          <div className="mx-auto max-w-6xl px-6">
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-heading text-xs font-semibold uppercase tracking-[0.22em] text-brand-lime">
                  Squad Spotlight
                </p>
                <KineticText
                  as="h2"
                  className="mt-2 font-heading text-3xl font-bold uppercase text-brand-snow sm:text-4xl"
                >
                  Top Impact Players
                </KineticText>
              </div>
              <Link
                href="/players"
                className="inline-flex items-center gap-2 rounded-lg border border-brand-snow bg-brand-snow px-4 py-2 text-xs font-bold uppercase tracking-wider text-brand-cobalt shadow-sm transition hover:bg-brand-lime hover:border-brand-lime hover:text-brand-ink"
              >
                <Users className="h-3.5 w-3.5" />
                View All {allPlayers.length} Players
              </Link>
            </div>

            <ScrollReveal className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredPlayers.map((player) => (
                <div key={player.id} data-reveal>
                  <TiltPlayerCard player={player} />
                </div>
              ))}
            </ScrollReveal>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer
        id="contact"
        className="border-t border-brand-snow/15 bg-brand-cobalt-deep"
      >
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 px-6 py-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-brand-snow-border bg-brand-snow p-1.5 shadow-lg">
            <Image
              src="/logo.png"
              alt="11 Brothers FC crest"
              width={44}
              height={44}
            />
          </div>
          <p className="font-heading text-sm uppercase tracking-[0.22em] text-brand-snow">
            11 Brothers FC &middot;{" "}
            <span className="text-brand-lime">Mohammadpur Zone</span>
          </p>
          <p className="text-xs text-brand-snow/55">
            &copy; {new Date().getFullYear()} 11 Brothers FC. All rights
            reserved.
          </p>
        </div>
      </footer>
    </>
  );
}

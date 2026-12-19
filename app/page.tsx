import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar, MapPin, Shield, Trophy, Users } from "lucide-react";
import { db } from "@/db";
import { fixtures, players, teams, venues } from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import KineticText from "./components/KineticText";
import ScoreMarquee from "./components/ScoreMarquee";
import ScrollReveal from "./components/ScrollReveal";
import SpotlightCard from "./components/SpotlightCard";
import TiltPlayerCard from "./components/TiltPlayerCard";

export const dynamic = "force-dynamic";

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function Home() {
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
    .slice(0, 4);

  const winPct =
    team && team.stats.matchesPlayed > 0
      ? Math.round((team.stats.wins / team.stats.matchesPlayed) * 100)
      : 0;

  return (
    <>
      <main className="relative overflow-hidden">
        {/* Hero */}
        <section className="relative overflow-hidden">
          {/* Watermark "11" */}
          <span
            aria-hidden
            className="pointer-events-none absolute -right-12 top-1/2 -translate-y-1/2 select-none font-heading text-[26rem] font-bold leading-none text-white/[0.025]"
          >
            11
          </span>

          <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 py-16 lg:grid-cols-12 lg:py-24">
            {/* Left content */}
            <div className="flex flex-col items-center text-center lg:col-span-7 lg:items-start lg:text-left">
              <div className="mb-6 flex items-center gap-3">
                <Image
                  src="/logo.png"
                  alt="11 Brothers FC crest"
                  width={54}
                  height={54}
                  className="drop-shadow-[0_0_24px_rgba(30,79,216,0.55)]"
                  priority
                />
                <Badge variant="default">Mohammadpur Zone &middot; Est. 2024</Badge>
              </div>

              <KineticText
                as="h1"
                triggerOnScroll={false}
                splitBy="words"
                className="font-heading text-5xl font-bold uppercase leading-[1.02] tracking-wide text-white sm:text-6xl lg:text-7xl"
              >
                Eleven Brothers,{" "}
                <span className="text-brand-gold">One Badge</span>
              </KineticText>

              <p className="mt-6 max-w-xl text-balance text-base leading-relaxed text-white/70 sm:text-lg">
                Built on the pitch and off it — 11 Brothers FC is a football
                club rooted in loyalty, discipline, and the belief that every
                player stands stronger beside his brothers.
              </p>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-4 lg:justify-start">
                <Link
                  href="/fixtures"
                  className="inline-flex h-12 items-center gap-2 rounded-lg bg-brand-gold px-7 font-semibold text-brand-navy-dark shadow-[0_0_28px_rgba(245,166,35,0.34)] transition hover:bg-brand-gold-light hover:shadow-[0_0_36px_rgba(245,166,35,0.5)]"
                >
                  See Fixtures
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#about"
                  className="inline-flex h-12 items-center gap-2 rounded-lg border border-white/20 bg-brand-navy/50 px-7 font-semibold text-white backdrop-blur-sm transition hover:border-brand-blue-light hover:bg-brand-blue/15 hover:text-brand-blue-light"
                >
                  Our Story
                </a>
              </div>
            </div>

            {/* Right lightweight pure CSS/SVG Tactical Pitch Crest Emblem (no Three.js loop) */}
            <div className="flex justify-center lg:col-span-5">
              <div className="relative flex h-[320px] w-[320px] items-center justify-center sm:h-[380px] sm:w-[380px]">
                {/* Pure SVG tactical pitch rings */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 380 380"
                  className="absolute inset-0 h-full w-full"
                  fill="none"
                >
                  <circle
                    cx="190"
                    cy="190"
                    r="172"
                    stroke="#4D7FFF"
                    strokeOpacity="0.24"
                    strokeWidth="1"
                    strokeDasharray="6 8"
                  />
                  <circle
                    cx="190"
                    cy="190"
                    r="138"
                    stroke="#F5A623"
                    strokeOpacity="0.34"
                    strokeWidth="1.25"
                  />
                  <circle
                    cx="190"
                    cy="190"
                    r="102"
                    stroke="#FFFFFF"
                    strokeOpacity="0.12"
                    strokeWidth="1"
                  />
                  <line
                    x1="18"
                    y1="190"
                    x2="362"
                    y2="190"
                    stroke="#4D7FFF"
                    strokeOpacity="0.16"
                    strokeWidth="1"
                  />
                  <line
                    x1="190"
                    y1="18"
                    x2="190"
                    y2="362"
                    stroke="#4D7FFF"
                    strokeOpacity="0.16"
                    strokeWidth="1"
                  />
                  <circle cx="190" cy="18" r="3.5" fill="#F5A623" />
                  <circle cx="362" cy="190" r="3.5" fill="#4D7FFF" />
                  <circle cx="190" cy="362" r="3.5" fill="#F5A623" />
                  <circle cx="18" cy="190" r="3.5" fill="#4D7FFF" />
                </svg>

                {/* Central club shield card */}
                <div className="relative flex h-44 w-44 flex-col items-center justify-center rounded-3xl border border-brand-gold/40 bg-brand-navy/85 p-5 shadow-[0_0_60px_rgba(30,79,216,0.35)] backdrop-blur-md">
                  <Image
                    src="/logo.png"
                    alt="11 Brothers FC official shield"
                    width={118}
                    height={118}
                    priority
                    className="drop-shadow-[0_6px_20px_rgba(0,0,0,0.65)]"
                  />
                </div>

                {/* Floating telemetry pills */}
                <div className="absolute -bottom-1 left-4 rounded-xl border border-white/12 bg-brand-navy-dark/95 px-3.5 py-2 shadow-lg backdrop-blur-md">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-white/45">
                    Win Rate
                  </p>
                  <p className="font-heading text-xl font-bold text-brand-gold">
                    {winPct}%
                  </p>
                </div>

                <div className="absolute right-3 top-4 rounded-xl border border-white/12 bg-brand-navy-dark/95 px-3.5 py-2 shadow-lg backdrop-blur-md">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-white/45">
                    Active Squad
                  </p>
                  <p className="font-heading text-xl font-bold text-brand-blue-light">
                    {allPlayers.length} Players
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Pitch line divider */}
          <div className="h-px w-full bg-gradient-to-r from-transparent via-brand-gold to-transparent" />
        </section>

        {/* Infinite Live-Score Marquee */}
        <ScoreMarquee fixtures={marqueeFixtures} />

        {/* Bento Overview Grid */}
        <section className="mx-auto max-w-6xl px-6 py-20">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-heading text-xs font-semibold uppercase tracking-[0.22em] text-brand-blue-light">
                Club Command Center
              </p>
              <KineticText
                as="h2"
                className="mt-2 font-heading text-3xl font-bold uppercase text-white sm:text-4xl"
              >
                Built for Matchday Nights
              </KineticText>
            </div>
            <Link
              href="/squad"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-gold transition hover:text-brand-gold-light"
            >
              Full Squad Stats
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <ScrollReveal className="grid grid-cols-1 gap-5 md:grid-cols-12">
            {/* Key Club Metrics Strip Bento */}
            <div data-reveal className="md:col-span-7">
              <SpotlightCard glowColor="gold" className="h-full p-7">
                <div className="flex items-center justify-between">
                  <Badge variant="default">Club Identity</Badge>
                  <Trophy className="h-5 w-5 text-brand-gold" />
                </div>
                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div className="rounded-xl border border-white/10 bg-brand-navy-dark/65 p-4 text-center">
                    <p className="font-heading text-3xl font-bold text-brand-gold">
                      {team?.founded ?? 2024}
                    </p>
                    <p className="mt-1 text-[11px] uppercase tracking-wider text-white/50">
                      Founded
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-brand-navy-dark/65 p-4 text-center">
                    <p className="font-heading text-3xl font-bold text-brand-gold">
                      11
                    </p>
                    <p className="mt-1 text-[11px] uppercase tracking-wider text-white/50">
                      Founders
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-brand-navy-dark/65 p-4 text-center">
                    <p className="font-heading text-3xl font-bold text-brand-blue-light">
                      {allPlayers.length}
                    </p>
                    <p className="mt-1 text-[11px] uppercase tracking-wider text-white/50">
                      Players
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-brand-navy-dark/65 p-4 text-center">
                    <p className="font-heading text-3xl font-bold text-white">
                      {winPct}%
                    </p>
                    <p className="mt-1 text-[11px] uppercase tracking-wider text-white/50">
                      Win Rate
                    </p>
                  </div>
                </div>
                {team && (
                  <p className="mt-5 text-xs text-white/55">
                    Season record:{" "}
                    <span className="font-semibold text-white">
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
              <SpotlightCard glowColor="blue" className="h-full p-7">
                <div className="flex items-center justify-between">
                  <Badge variant="blue">Next Matchday</Badge>
                  <Calendar className="h-5 w-5 text-brand-blue-light" />
                </div>
                {nextMatch ? (
                  <div className="mt-6 flex h-[calc(100%-3rem)] flex-col justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-widest text-white/45">
                        vs {nextMatch.opponentZone} Zone
                      </p>
                      <h3 className="mt-1 font-heading text-2xl font-bold text-white">
                        Mohammadpur vs{" "}
                        <span className="text-brand-gold">
                          {nextMatch.opponentName}
                        </span>
                      </h3>
                      <p className="mt-2 text-sm text-white/65">
                        {formatDate(nextMatch.date)} &middot; {nextMatch.time}
                      </p>
                      {nextVenue && (
                        <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-brand-blue-light">
                          <MapPin className="h-3.5 w-3.5" />
                          {nextVenue.name}
                        </p>
                      )}
                    </div>
                    <Link
                      href="/fixtures"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-gold transition hover:text-brand-gold-light"
                    >
                      View all fixtures
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ) : (
                  <p className="mt-6 text-sm text-white/55">
                    No upcoming matches scheduled yet.
                  </p>
                )}
              </SpotlightCard>
            </div>

            {/* Our Story Bento */}
            <div data-reveal id="about" className="scroll-mt-24 md:col-span-8">
              <SpotlightCard glowColor="gold" className="h-full p-7 sm:p-9">
                <div className="grid grid-cols-1 items-center gap-8 sm:grid-cols-12">
                  <div className="sm:col-span-8">
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4 text-brand-gold" />
                      <p className="font-heading text-xs font-semibold uppercase tracking-[0.22em] text-brand-blue-light">
                        Our Story
                      </p>
                    </div>
                    <h2 className="mt-3 font-heading text-3xl font-bold text-white sm:text-4xl">
                      More than a team
                    </h2>
                    <p className="mt-4 leading-relaxed text-white/70">
                      11 Brothers FC started as a group of friends who treated
                      the pitch like family. Today that same spirit runs through
                      every training session, every matchday, and every player
                      who wears the crest — a shield built on trust, and a star
                      earned through effort.
                    </p>
                  </div>
                  <div className="flex justify-center sm:col-span-4">
                    <div className="relative flex h-40 w-40 items-center justify-center rounded-2xl border border-brand-gold/25 bg-brand-navy-dark/70 p-4 shadow-[0_0_40px_rgba(30,79,216,0.3)]">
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
              <SpotlightCard glowColor="blue" className="h-full p-7">
                <div className="flex items-center justify-between">
                  <Badge variant="navy">{allVenues.length} Home Grounds</Badge>
                  <MapPin className="h-5 w-5 text-brand-gold" />
                </div>
                <h3 className="mt-5 font-heading text-2xl font-bold text-white">
                  Go 7 Turf, Mohammadpur
                </h3>
                <p className="mt-2 text-sm text-white/65">
                  Every Thursday, 9:00 PM &ndash; 10:30 PM under the lights at
                  40 Feet Road, Mohammadpur.
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {allVenues.map((v) => (
                    <span
                      key={v.id}
                      className="rounded-md border border-white/10 bg-brand-navy-dark/70 px-2.5 py-1 text-xs text-white/75"
                    >
                      {v.area}
                    </span>
                  ))}
                </div>
                <Link
                  href="/venues"
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-gold transition hover:text-brand-gold-light"
                >
                  Explore venues
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </SpotlightCard>
            </div>
          </ScrollReveal>
        </section>

        {/* Featured 3D Tilt Player Cards */}
        <section className="border-t border-white/10 bg-brand-navy/25 py-20">
          <div className="mx-auto max-w-6xl px-6">
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-heading text-xs font-semibold uppercase tracking-[0.22em] text-brand-blue-light">
                  Squad Spotlight
                </p>
                <KineticText
                  as="h2"
                  className="mt-2 font-heading text-3xl font-bold uppercase text-white sm:text-4xl"
                >
                  Top Impact Players
                </KineticText>
              </div>
              <Link
                href="/players"
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-brand-navy/60 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white transition hover:border-brand-gold/60 hover:text-brand-gold-light"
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
        className="border-t border-white/10 bg-brand-navy-dark"
      >
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-5 px-6 py-12 text-center">
          <Image
            src="/logo.png"
            alt="11 Brothers FC crest"
            width={48}
            height={48}
          />
          <p className="font-heading text-sm uppercase tracking-[0.22em] text-white/70">
            11 Brothers FC &middot; Mohammadpur Zone
          </p>
          <p className="text-xs text-white/40">
            &copy; {new Date().getFullYear()} 11 Brothers FC. All rights
            reserved.
          </p>
        </div>
      </footer>
    </>
  );
}

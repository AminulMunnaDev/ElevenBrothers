import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Award,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Footprints,
  HeartPulse,
  MapPin,
  MessageCircle,
  Phone,
  Ruler,
  Scale,
  Shield,
  UserCheck,
} from "lucide-react";
import { db } from "@/db";
import { players } from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import KineticText from "../../components/KineticText";
import PlayerHeroCard3D from "../../components/PlayerHeroCard3D";
import PlayerRadarChart from "../../components/PlayerRadarChart";
import ScrollReveal from "../../components/ScrollReveal";
import SpotlightCard from "../../components/SpotlightCard";

export const dynamic = "force-dynamic";

function normalizeExternalUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function formatDate(dateStr: string | null | undefined) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function PlayerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const playerId = Number(id);
  if (!Number.isInteger(playerId)) return notFound();

  const [[player], rosterIndex] = await Promise.all([
    db.select().from(players).where(eq(players.id, playerId)).limit(1),
    db
      .select({
        id: players.id,
        jerseyNumber: players.jerseyNumber,
        fullName: players.fullName,
      })
      .from(players)
      .orderBy(asc(players.jerseyNumber), asc(players.id)),
  ]);

  if (!player) return notFound();

  const currentIdx = rosterIndex.findIndex((p) => p.id === player.id);
  const prevPlayer =
    rosterIndex.length > 1
      ? rosterIndex[(currentIdx - 1 + rosterIndex.length) % rosterIndex.length]
      : null;
  const nextPlayer =
    rosterIndex.length > 1
      ? rosterIndex[(currentIdx + 1) % rosterIndex.length]
      : null;

  const { statsLifetime, statsBySeason } = player;
  const goalInvolvements = statsLifetime.goals + statsLifetime.assists;
  const perMatch =
    statsLifetime.matches > 0
      ? (goalInvolvements / statsLifetime.matches).toFixed(2)
      : "0.00";

  const fbUrl = normalizeExternalUrl(player.socialMedia?.facebook);
  const igUrl = normalizeExternalUrl(player.socialMedia?.instagram);
  const ytUrl = normalizeExternalUrl(player.socialMedia?.youtube);
  const hasAnySocial = Boolean(fbUrl || igUrl || ytUrl);
  const phone = player.contact?.phone?.trim() || null;
  const guardian = player.contact?.guardianContact?.trim() || null;

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      {/* Contextual Breadcrumb + Adjacent Player Scouting Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label="Breadcrumb"
          className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-brand-navy/50 px-3.5 py-1.5 text-xs backdrop-blur-sm"
        >
          <Link
            href="/players"
            className="font-semibold uppercase tracking-wider text-white/65 transition hover:text-brand-gold-light"
          >
            Squad
          </Link>
          <span className="text-white/25">/</span>
          <span className="font-heading font-bold tracking-wider text-brand-gold">
            #{player.jerseyNumber} {player.fullName}
          </span>
        </nav>

        {(prevPlayer || nextPlayer) && (
          <div className="flex items-center gap-2">
            {prevPlayer && (
              <Link
                href={`/players/${prevPlayer.id}`}
                title={`Previous: #${prevPlayer.jerseyNumber} ${prevPlayer.fullName}`}
                className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-brand-navy/50 px-3 py-1.5 text-xs font-semibold text-white/75 transition hover:border-brand-gold/50 hover:text-brand-gold-light"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>#{prevPlayer.jerseyNumber}</span>
              </Link>
            )}
            {nextPlayer && (
              <Link
                href={`/players/${nextPlayer.id}`}
                title={`Next: #${nextPlayer.jerseyNumber} ${nextPlayer.fullName}`}
                className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-brand-navy/50 px-3 py-1.5 text-xs font-semibold text-white/75 transition hover:border-brand-gold/50 hover:text-brand-gold-light"
              >
                <span>#{nextPlayer.jerseyNumber}</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Hero Section: 3D Interactive Player Card + Complete Scouting Dossier */}
      <section className="mt-8 grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
        {/* Left: 3D Interactive Holographic Portrait Card */}
        <div className="lg:col-span-4">
          <PlayerHeroCard3D
            fullName={player.fullName}
            nickname={player.nickname}
            jerseyNumber={player.jerseyNumber}
            positionShort={player.positionShort}
            positionsShort={player.positionsShort}
            photo={player.photo}
            status={player.status}
            zone={player.zone}
            stats={statsLifetime}
          />
        </div>

        {/* Right: Full Player Bio, Contact & Socials */}
        <div className="lg:col-span-8">
          <SpotlightCard glowColor="gold" className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              {player.positions.map((pos, i) => (
                <Badge key={pos} variant={i === 0 ? "blue" : "outline"}>
                  {pos}
                </Badge>
              ))}
              <Badge variant={player.status === "Active" ? "win" : "loss"}>
                {player.status}
              </Badge>
            </div>

            <KineticText
              as="h1"
              triggerOnScroll={false}
              className="mt-3 font-heading text-4xl font-bold uppercase tracking-wide text-white sm:text-5xl"
            >
              {player.fullName}
            </KineticText>

            {player.nickname && (
              <p className="mt-0.5 text-sm font-medium text-brand-gold-light">
                &ldquo;{player.nickname}&rdquo;
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-white/60">
              <span className="inline-flex items-center gap-1.5">
                <Shield className="h-4 w-4 text-brand-gold" />
                {player.team}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-brand-blue-light" />
                {player.zone} Zone
              </span>
              {player.previousTeam && (
                <span>Previously: {player.previousTeam}</span>
              )}
              {player.joinedDate && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-brand-gold" />
                  Joined {formatDate(player.joinedDate)}
                </span>
              )}
            </div>

            {/* Contact & Social Media Bar */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5 border-y border-white/10 py-4">
              {phone && (
                <>
                  <a
                    href={`tel:${phone}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-brand-blue-light/40 bg-brand-blue/20 px-3.5 py-2 text-xs font-semibold text-brand-blue-light transition hover:border-brand-blue-light hover:text-white"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {phone}
                  </a>
                  <a
                    href={`https://wa.me/${phone.replace(/[^\d]/g, "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                </>
              )}

              {fbUrl && (
                <a
                  href={fbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#1877F2]/40 bg-[#1877F2]/15 px-3.5 py-2 text-xs font-semibold text-[#70a9ff] transition hover:border-[#1877F2] hover:bg-[#1877F2]/25 hover:text-white"
                >
                  <FacebookIcon />
                  Facebook
                  <ExternalLink className="h-3 w-3 opacity-65" />
                </a>
              )}

              {igUrl && (
                <a
                  href={igUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-pink-400/35 bg-pink-500/15 px-3.5 py-2 text-xs font-semibold text-pink-300 transition hover:border-pink-400 hover:bg-pink-500/25 hover:text-white"
                >
                  <InstagramIcon />
                  Instagram
                  <ExternalLink className="h-3 w-3 opacity-65" />
                </a>
              )}

              {ytUrl && (
                <a
                  href={ytUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-400/35 bg-red-500/15 px-3.5 py-2 text-xs font-semibold text-red-300 transition hover:border-red-400 hover:bg-red-500/25 hover:text-white"
                >
                  <YouTubeIcon />
                  YouTube
                  <ExternalLink className="h-3 w-3 opacity-65" />
                </a>
              )}

              {!phone && !hasAnySocial && (
                <p className="text-xs text-white/40">
                  No contact or social links added yet — add them in the Admin
                  Dashboard.
                </p>
              )}
            </div>

            {/* Physical & Profile Details Grid */}
            <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <BioTile
                icon={<Calendar className="h-3.5 w-3.5 text-brand-gold" />}
                label="Age"
                value={`${player.age} yrs`}
                sub={formatDate(player.dateOfBirth)}
              />
              <BioTile
                icon={<Ruler className="h-3.5 w-3.5 text-brand-blue-light" />}
                label="Height"
                value={player.height ? `${player.height} cm` : "—"}
              />
              <BioTile
                icon={<Scale className="h-3.5 w-3.5 text-brand-blue-light" />}
                label="Weight"
                value={player.weight ? `${player.weight} kg` : "—"}
              />
              <BioTile
                icon={<Footprints className="h-3.5 w-3.5 text-brand-gold" />}
                label="Preferred Foot"
                value={player.preferredFoot}
                highlight
              />
              {player.fitnessRating != null && (
                <BioTile
                  icon={<HeartPulse className="h-3.5 w-3.5 text-emerald-400" />}
                  label="Fitness Rating"
                  value={`${player.fitnessRating} / 100`}
                />
              )}
              {player.trainingAttendance != null && (
                <BioTile
                  icon={<UserCheck className="h-3.5 w-3.5 text-brand-blue-light" />}
                  label="Attendance"
                  value={`${player.trainingAttendance}%`}
                />
              )}
              {guardian && (
                <BioTile
                  icon={<Phone className="h-3.5 w-3.5 text-brand-gold" />}
                  label="Emergency Contact"
                  value={guardian}
                  className="col-span-2"
                />
              )}
            </dl>

            {/* Awards */}
            {player.awards && player.awards.length > 0 && (
              <div className="mt-6 border-t border-white/10 pt-5">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-brand-gold">
                  <Award className="h-4 w-4" />
                  Honors &amp; Awards
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {player.awards.map((award) => (
                    <Badge key={award} variant="default">
                      {award}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </SpotlightCard>
        </div>
      </section>

      {/* Interactive Radar Chart + Lifetime Stats Bento */}
      <ScrollReveal className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div data-reveal className="lg:col-span-5">
          <SpotlightCard glowColor="blue" className="h-full p-6">
            <Badge variant="blue">Performance Telemetry</Badge>
            <h2 className="mt-3 font-heading text-2xl font-bold uppercase text-white">
              Player Radar
            </h2>
            <p className="mt-1 text-xs text-white/50">
              Interactive 6-axis breakdown of scoring, playmaking, and
              discipline.
            </p>
            <div className="mt-3">
              <PlayerRadarChart
                playerName={player.fullName}
                stats={statsLifetime}
                seasonsCount={statsBySeason.length}
              />
            </div>
          </SpotlightCard>
        </div>

        <div data-reveal className="lg:col-span-7">
          <SpotlightCard glowColor="gold" className="h-full p-6">
            <Badge variant="default">Career Totals</Badge>
            <h2 className="mt-3 font-heading text-2xl font-bold uppercase text-white">
              Lifetime Stats
            </h2>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <StatCard label="Matches" value={statsLifetime.matches} />
              <StatCard label="Goals" value={statsLifetime.goals} tone="gold" />
              <StatCard
                label="Assists"
                value={statsLifetime.assists}
                tone="blue"
              />
              <StatCard label="G+A / Match" value={perMatch} tone="gold" />
              <StatCard
                label="Yellow Cards"
                value={statsLifetime.yellowCards}
                tone="warn"
              />
              <StatCard
                label="Red Cards"
                value={statsLifetime.redCards}
                tone="danger"
              />
            </div>
          </SpotlightCard>
        </div>
      </ScrollReveal>

      {/* Season breakdown */}
      {statsBySeason.length > 0 && (
        <ScrollReveal className="mt-8">
          <div data-reveal>
            <SpotlightCard glowColor="blue" className="p-6">
              <h2 className="font-heading text-2xl font-bold uppercase text-white">
                Season by Season
              </h2>
              <div className="mt-4 overflow-x-auto rounded-xl border border-white/10">
                <table className="w-full min-w-[560px] border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-white/10 bg-brand-navy/90 text-white">
                      <th className="px-4 py-3 text-left font-heading text-xs font-semibold uppercase tracking-wider">
                        Season
                      </th>
                      <th className="px-4 py-3 text-left font-heading text-xs font-semibold uppercase tracking-wider">
                        Competition
                      </th>
                      <th className="px-4 py-3 text-right font-heading text-xs font-semibold uppercase tracking-wider">
                        MP
                      </th>
                      <th className="px-4 py-3 text-right font-heading text-xs font-semibold uppercase tracking-wider">
                        G
                      </th>
                      <th className="px-4 py-3 text-right font-heading text-xs font-semibold uppercase tracking-wider">
                        A
                      </th>
                      <th className="px-4 py-3 text-right font-heading text-xs font-semibold uppercase tracking-wider">
                        YC
                      </th>
                      <th className="px-4 py-3 text-right font-heading text-xs font-semibold uppercase tracking-wider">
                        RC
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {statsBySeason.map((s, i) => (
                      <tr
                        key={`${s.season}-${s.competition}`}
                        className={
                          i % 2 === 0
                            ? "bg-brand-navy-dark/50"
                            : "bg-white/[0.02]"
                        }
                      >
                        <td className="px-4 py-3 font-semibold text-white">
                          {s.season}
                        </td>
                        <td className="px-4 py-3 text-white/70">
                          {s.competition}
                        </td>
                        <td className="px-4 py-3 text-right text-white/70">
                          {s.matches}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-brand-gold">
                          {s.goals}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-brand-blue-light">
                          {s.assists}
                        </td>
                        <td className="px-4 py-3 text-right text-brand-gold-light">
                          {s.yellowCards}
                        </td>
                        <td className="px-4 py-3 text-right text-red-400">
                          {s.redCards}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </SpotlightCard>
          </div>
        </ScrollReveal>
      )}
    </main>
  );
}

function BioTile({
  icon,
  label,
  value,
  sub,
  highlight,
  className,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string | null;
  highlight?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`rounded-xl border border-white/10 bg-brand-navy-dark/70 p-3.5 ${
        className ?? ""
      }`}
    >
      <dt className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/45">
        {icon}
        {label}
      </dt>
      <dd
        className={`mt-1.5 font-heading text-xl font-bold ${
          highlight ? "text-brand-gold" : "text-white"
        }`}
      >
        {value}
      </dd>
      {sub && <p className="mt-0.5 text-[11px] text-white/45">{sub}</p>}
    </div>
  );
}

function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number | string;
  tone?: "gold" | "blue" | "warn" | "danger";
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-brand-navy-dark/70 p-4">
      <p className="text-[11px] uppercase tracking-wider text-white/45">
        {label}
      </p>
      <p
        className={`mt-1.5 font-heading text-3xl font-bold ${
          tone === "warn"
            ? "text-brand-gold-light"
            : tone === "danger"
            ? "text-red-400"
            : tone === "gold"
            ? "text-brand-gold"
            : tone === "blue"
            ? "text-brand-blue-light"
            : "text-white"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function FacebookIcon() {
  return (
    <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

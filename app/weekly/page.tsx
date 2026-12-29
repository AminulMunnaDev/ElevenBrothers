import { desc } from "drizzle-orm";
import Link from "next/link";
import { Award, Calendar, Crown, MapPin, Shield, Users } from "lucide-react";
import { db } from "@/db";
import { players, venues, weeklyGames } from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import KineticText from "../components/KineticText";
import PlayerAvatar from "../components/PlayerAvatar";
import SpotlightCard from "../components/SpotlightCard";

export const dynamic = "force-dynamic";

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function WeeklyGamesPage() {
  const [allGames, allPlayers, allVenues] = await Promise.all([
    db.select().from(weeklyGames).orderBy(desc(weeklyGames.matchDate)),
    db.select().from(players),
    db.select().from(venues),
  ]);

  const playerById = new Map(allPlayers.map((p) => [p.id, p]));
  const venueById = new Map(allVenues.map((v) => [v.id, v]));

  const featuredGame =
    allGames.find((g) => g.status === "upcoming") ?? allGames[0] ?? null;

  // Weekly 8v8 leaderboard across all completed games
  const weeklyStats = new Map<number, { goals: number; assists: number }>();
  for (const g of allGames) {
    if (g.status !== "completed") continue;
    for (const ev of g.events) {
      const cur = weeklyStats.get(ev.playerId) ?? { goals: 0, assists: 0 };
      cur.goals += ev.goals;
      cur.assists += ev.assists;
      weeklyStats.set(ev.playerId, cur);
    }
  }
  const topWeekly = Array.from(weeklyStats.entries())
    .sort((a, b) => b[1].goals - a[1].goals || b[1].assists - a[1].assists)
    .slice(0, 6);

  return (
    <main className="mx-auto max-w-6xl px-6 py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge variant="default">Zone-Exclusive 8 vs 8</Badge>
          <KineticText
            as="h1"
            triggerOnScroll={false}
            className="mt-3 font-heading text-4xl font-bold uppercase text-brand-snow sm:text-5xl"
          >
            Weekly 8v8 Matchday
          </KineticText>
          <p className="mt-3 max-w-2xl text-brand-snow/75">
            Every week, 16 registered players from the same zone split into two
            8-a-side squads — Cobalt Blue 8 vs Solar Gold 8.
          </p>
        </div>

        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 rounded-lg border border-brand-snow/25 bg-brand-cobalt-deep/80 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-brand-snow transition hover:border-brand-lime hover:text-brand-lime"
        >
          <Shield className="h-3.5 w-3.5" />
          Draft in Admin
        </Link>
      </div>

      {!featuredGame ? (
        <div className="snow-panel mt-10 rounded-2xl p-12 text-center">
          <Users className="mx-auto h-10 w-10 text-brand-cobalt" />
          <h2 className="mt-3 font-heading text-2xl font-bold uppercase text-brand-ink">
            No Weekly 8v8 Games Scheduled Yet
          </h2>
          <p className="mt-1.5 text-sm text-brand-ink-muted">
            Admins and Zone Moderators can draft weekly 8 vs 8 squads under{" "}
            <span className="font-semibold text-brand-cobalt">
              Admin → 8v8 Weekly
            </span>
            .
          </p>
        </div>
      ) : (
        <div className="mt-10 space-y-10">
          {/* Featured 8v8 Lineup Match Card */}
          <SpotlightCard surface="snow" glowColor="lime" className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-snow-border pb-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="default">
                    {featuredGame.status === "upcoming"
                      ? "Next 8v8 Match"
                      : "Latest 8v8 Result"}
                  </Badge>
                  <Badge variant="cobalt">{featuredGame.zone} Zone Only</Badge>
                </div>
                <h2 className="mt-2 font-heading text-3xl font-bold uppercase text-brand-ink">
                  {featuredGame.title}
                </h2>
                <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-brand-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-brand-cobalt" />
                    {formatDate(featuredGame.matchDate)} &middot;{" "}
                    {featuredGame.matchTime}
                  </span>
                  {featuredGame.venueId &&
                    venueById.get(featuredGame.venueId) && (
                      <span className="inline-flex items-center gap-1 font-semibold text-brand-cobalt">
                        <MapPin className="h-3.5 w-3.5" />
                        {venueById.get(featuredGame.venueId)?.name}
                      </span>
                    )}
                </p>
              </div>

              {featuredGame.status === "completed" && (
                <div className="flex items-center gap-3 rounded-2xl bg-brand-cobalt-deep px-5 py-3 text-brand-snow">
                  <span className="font-heading text-3xl font-bold text-brand-snow">
                    {featuredGame.scoreA}
                  </span>
                  <span className="text-brand-lime">&ndash;</span>
                  <span className="font-heading text-3xl font-bold text-brand-lime">
                    {featuredGame.scoreB}
                  </span>
                </div>
              )}
            </div>

            {/* 8 vs 8 Side-by-Side Squads */}
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Team A (Cobalt Blue 8) */}
              <div className="overflow-hidden rounded-2xl border-2 border-brand-cobalt bg-brand-snow-soft">
                <div className="flex items-center justify-between bg-brand-cobalt px-4 py-3 text-brand-snow">
                  <span className="font-heading text-lg font-bold uppercase tracking-wide">
                    {featuredGame.teamAName}
                  </span>
                  <span className="rounded-full bg-brand-cobalt-deep px-2.5 py-0.5 text-xs font-bold text-brand-lime">
                    {featuredGame.teamAPlayerIds.length} / 8
                  </span>
                </div>
                <div className="divide-y divide-brand-snow-border bg-white">
                  {featuredGame.teamAPlayerIds.map((pid) => {
                    const p = playerById.get(pid);
                    if (!p) return null;
                    return (
                      <Link
                        key={pid}
                        href={`/players/${p.id}`}
                        className="flex items-center justify-between px-4 py-2.5 transition hover:bg-brand-snow-soft"
                      >
                        <div className="flex items-center gap-3">
                          <PlayerAvatar
                            photo={p.photo}
                            fullName={p.fullName}
                            jerseyNumber={p.jerseyNumber}
                            size="sm"
                          />
                          <span className="text-sm font-semibold text-brand-ink">
                            {p.fullName}
                          </span>
                        </div>
                        <span className="rounded bg-brand-cobalt px-2 py-0.5 font-heading text-[11px] font-bold text-brand-snow">
                          {p.positionShort}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Team B (Solar Gold 8) */}
              <div className="overflow-hidden rounded-2xl border-2 border-brand-lime bg-brand-snow-soft">
                <div className="flex items-center justify-between bg-brand-lime px-4 py-3 text-brand-ink">
                  <span className="font-heading text-lg font-bold uppercase tracking-wide">
                    {featuredGame.teamBName}
                  </span>
                  <span className="rounded-full bg-brand-cobalt-deep px-2.5 py-0.5 text-xs font-bold text-brand-lime">
                    {featuredGame.teamBPlayerIds.length} / 8
                  </span>
                </div>
                <div className="divide-y divide-brand-snow-border bg-white">
                  {featuredGame.teamBPlayerIds.map((pid) => {
                    const p = playerById.get(pid);
                    if (!p) return null;
                    return (
                      <Link
                        key={pid}
                        href={`/players/${p.id}`}
                        className="flex items-center justify-between px-4 py-2.5 transition hover:bg-brand-snow-soft"
                      >
                        <div className="flex items-center gap-3">
                          <PlayerAvatar
                            photo={p.photo}
                            fullName={p.fullName}
                            jerseyNumber={p.jerseyNumber}
                            size="sm"
                          />
                          <span className="text-sm font-semibold text-brand-ink">
                            {p.fullName}
                          </span>
                        </div>
                        <span className="rounded bg-brand-cobalt-deep px-2 py-0.5 font-heading text-[11px] font-bold text-brand-lime">
                          {p.positionShort}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>

            {featuredGame.mvpPlayerId &&
              playerById.get(featuredGame.mvpPlayerId) && (
                <div className="mt-5 flex items-center justify-center">
                  <Badge variant="default" className="px-4 py-1 text-sm">
                    <Crown className="h-4 w-4" />
                    Man of the Match:{" "}
                    {playerById.get(featuredGame.mvpPlayerId)?.fullName}
                  </Badge>
                </div>
              )}
          </SpotlightCard>

          {/* Past Games + Weekly Leaderboard */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="snow-panel overflow-hidden rounded-2xl">
                <div className="border-b border-brand-snow-border bg-brand-cobalt-deep px-5 py-3.5 text-brand-snow">
                  <h3 className="font-heading text-base font-bold uppercase tracking-wider">
                    All Weekly 8v8 Sessions ({allGames.length})
                  </h3>
                </div>
                <div className="divide-y divide-brand-snow-border bg-white">
                  {allGames.map((g) => (
                    <div
                      key={g.id}
                      className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-heading text-lg font-bold text-brand-ink">
                          {g.title}
                        </p>
                        <p className="text-xs text-brand-ink-muted">
                          {formatDate(g.matchDate)} &middot; {g.zone} Zone
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-brand-cobalt">
                          {g.teamAName}
                        </span>
                        <span className="rounded bg-brand-cobalt-deep px-2.5 py-0.5 font-heading text-sm font-bold text-brand-lime">
                          {g.status === "completed"
                            ? `${g.scoreA} – ${g.scoreB}`
                            : "8v8"}
                        </span>
                        <span className="text-xs font-bold text-brand-ink">
                          {g.teamBName}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="snow-panel overflow-hidden rounded-2xl">
                <div className="flex items-center gap-2 border-b border-brand-snow-border bg-brand-cobalt-deep px-5 py-3.5 text-brand-snow">
                  <Award className="h-4 w-4 text-brand-lime" />
                  <h3 className="font-heading text-base font-bold uppercase tracking-wider">
                    Weekly 8v8 Top Performers
                  </h3>
                </div>
                {topWeekly.length === 0 ? (
                  <p className="p-6 text-center text-xs text-brand-ink-muted">
                    Stats appear once weekly 8v8 matches are completed.
                  </p>
                ) : (
                  <div className="divide-y divide-brand-snow-border bg-white">
                    {topWeekly.map(([pid, s], i) => {
                      const p = playerById.get(pid);
                      if (!p) return null;
                      return (
                        <Link
                          key={pid}
                          href={`/players/${p.id}`}
                          className="flex items-center justify-between px-4 py-3 transition hover:bg-brand-snow-soft"
                        >
                          <div className="flex items-center gap-3">
                            <span className="font-heading text-sm font-bold text-brand-ink-muted">
                              #{i + 1}
                            </span>
                            <span className="text-sm font-bold text-brand-ink">
                              {p.fullName}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs font-bold">
                            <span className="rounded bg-brand-lime px-2 py-0.5 text-brand-ink">
                              {s.goals}G
                            </span>
                            <span className="rounded bg-brand-cobalt/12 px-2 py-0.5 text-brand-cobalt">
                              {s.assists}A
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

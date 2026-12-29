import { asc, desc } from "drizzle-orm";
import Link from "next/link";
import { Award, Calendar, Crown, MapPin, Shield, Trophy, Users } from "lucide-react";
import { db } from "@/db";
import {
  players,
  tournamentMatches,
  tournaments,
  tournamentTeams,
  venues,
} from "@/db/schema";
import { Badge } from "@/components/ui/badge";
import KineticText from "../components/KineticText";
import PlayerAvatar from "../components/PlayerAvatar";
import SpotlightCard from "../components/SpotlightCard";

export const dynamic = "force-dynamic";

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function TournamentsPage() {
  const [allTournaments, allTeams, allMatches, allPlayers, allVenues] =
    await Promise.all([
      db.select().from(tournaments).orderBy(desc(tournaments.createdAt)),
      db.select().from(tournamentTeams).orderBy(asc(tournamentTeams.id)),
      db
        .select()
        .from(tournamentMatches)
        .orderBy(desc(tournamentMatches.matchDate)),
      db.select().from(players),
      db.select().from(venues),
    ]);

  const playerById = new Map(allPlayers.map((p) => [p.id, p]));
  const venueById = new Map(allVenues.map((v) => [v.id, v]));

  return (
    <main className="mx-auto max-w-6xl px-6 py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Badge variant="default">Registered Players Only</Badge>
          <KineticText
            as="h1"
            triggerOnScroll={false}
            className="mt-3 font-heading text-4xl font-bold uppercase text-brand-snow sm:text-5xl"
          >
            Club Tournaments
          </KineticText>
          <p className="mt-3 max-w-2xl text-brand-snow/75">
            Official multi-team cups featuring only registered 11 Brothers FC
            players — complete with live points tables, Golden Boot standings,
            and matchday stats.
          </p>
        </div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 rounded-lg border border-brand-snow/25 bg-brand-cobalt-deep/80 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-brand-snow transition hover:border-brand-lime hover:text-brand-lime"
        >
          <Shield className="h-3.5 w-3.5" />
          Manage in Admin
        </Link>
      </div>

      {allTournaments.length === 0 ? (
        <div className="snow-panel mt-10 rounded-2xl p-12 text-center">
          <Trophy className="mx-auto h-10 w-10 text-brand-cobalt" />
          <h2 className="mt-3 font-heading text-2xl font-bold uppercase text-brand-ink">
            No Tournaments Launched Yet
          </h2>
          <p className="mt-1.5 text-sm text-brand-ink-muted">
            Create a multi-team tournament in the Admin Dashboard using
            registered squad players to launch standings and fixtures here.
          </p>
        </div>
      ) : (
        <div className="mt-10 space-y-14">
          {allTournaments.map((t) => {
            const tTeams = allTeams.filter((team) => team.tournamentId === t.id);
            const tMatches = allMatches.filter((m) => m.tournamentId === t.id);
            const teamById = new Map(tTeams.map((team) => [team.id, team]));

            // Compute standings
            const standings = tTeams
              .map((team) => ({
                team,
                played: 0,
                w: 0,
                d: 0,
                l: 0,
                gf: 0,
                ga: 0,
                gd: 0,
                pts: 0,
              }))
              .map((row) => {
                for (const m of tMatches) {
                  if (
                    m.status !== "completed" ||
                    m.scoreA == null ||
                    m.scoreB == null
                  ) {
                    continue;
                  }
                  if (m.teamAId === row.team.id) {
                    row.played++;
                    row.gf += m.scoreA;
                    row.ga += m.scoreB;
                    if (m.scoreA > m.scoreB) {
                      row.w++;
                      row.pts += 3;
                    } else if (m.scoreA === m.scoreB) {
                      row.d++;
                      row.pts += 1;
                    } else {
                      row.l++;
                    }
                  } else if (m.teamBId === row.team.id) {
                    row.played++;
                    row.gf += m.scoreB;
                    row.ga += m.scoreA;
                    if (m.scoreB > m.scoreA) {
                      row.w++;
                      row.pts += 3;
                    } else if (m.scoreB === m.scoreA) {
                      row.d++;
                      row.pts += 1;
                    } else {
                      row.l++;
                    }
                  }
                }
                row.gd = row.gf - row.ga;
                return row;
              })
              .sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf);

            // Compute Golden Boot & Top Assists from match events
            const playerTotals = new Map<
              number,
              { goals: number; assists: number; yc: number; rc: number }
            >();
            for (const m of tMatches) {
              if (m.status !== "completed") continue;
              for (const ev of m.events) {
                const cur = playerTotals.get(ev.playerId) ?? {
                  goals: 0,
                  assists: 0,
                  yc: 0,
                  rc: 0,
                };
                cur.goals += ev.goals;
                cur.assists += ev.assists;
                cur.yc += ev.yellowCards;
                cur.rc += ev.redCards;
                playerTotals.set(ev.playerId, cur);
              }
            }

            const topScorers = Array.from(playerTotals.entries())
              .filter(([, s]) => s.goals > 0 || s.assists > 0)
              .sort(
                (a, b) =>
                  b[1].goals - a[1].goals || b[1].assists - a[1].assists
              )
              .slice(0, 6);

            return (
              <section key={t.id} className="space-y-6">
                {/* Tournament Banner */}
                <SpotlightCard surface="cobalt" glowColor="lime" className="p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="default">{t.status}</Badge>
                        <Badge variant="limeOutline">
                          {t.zone} Zone &middot; {t.format} &middot; {t.season}
                        </Badge>
                      </div>
                      <h2 className="mt-2 font-heading text-3xl font-bold uppercase text-brand-snow">
                        {t.name}
                      </h2>
                      {t.description && (
                        <p className="mt-1 text-sm text-brand-snow/75">
                          {t.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-center">
                      <div className="rounded-xl bg-brand-snow px-4 py-2 text-brand-ink">
                        <p className="font-heading text-2xl font-bold text-brand-cobalt">
                          {tTeams.length}
                        </p>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-brand-ink-muted">
                          Teams
                        </p>
                      </div>
                      <div className="rounded-xl bg-brand-lime px-4 py-2 text-brand-ink">
                        <p className="font-heading text-2xl font-bold">
                          {tMatches.length}
                        </p>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-brand-cobalt-deep">
                          Matches
                        </p>
                      </div>
                    </div>
                  </div>
                </SpotlightCard>

                {/* Standings + Golden Boot Grid */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Points Table */}
                  <div className="lg:col-span-7">
                    <div className="snow-panel overflow-hidden rounded-2xl">
                      <div className="flex items-center justify-between border-b border-brand-snow-border bg-brand-cobalt-deep px-5 py-3.5 text-brand-snow">
                        <h3 className="flex items-center gap-2 font-heading text-base font-bold uppercase tracking-wider">
                          <Trophy className="h-4 w-4 text-brand-lime" />
                          Points Table
                        </h3>
                        <span className="text-[11px] text-brand-snow/65">
                          W=3 · D=1 · L=0
                        </span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[460px] border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-brand-snow-border bg-brand-snow-soft text-brand-ink-muted">
                              <th className="px-4 py-2.5 text-left font-heading uppercase">
                                #
                              </th>
                              <th className="px-4 py-2.5 text-left font-heading uppercase">
                                Team
                              </th>
                              <th className="px-2 py-2.5 text-right font-heading">
                                P
                              </th>
                              <th className="px-2 py-2.5 text-right font-heading">
                                W
                              </th>
                              <th className="px-2 py-2.5 text-right font-heading">
                                D
                              </th>
                              <th className="px-2 py-2.5 text-right font-heading">
                                L
                              </th>
                              <th className="px-2 py-2.5 text-right font-heading">
                                GF
                              </th>
                              <th className="px-2 py-2.5 text-right font-heading">
                                GD
                              </th>
                              <th className="px-4 py-2.5 text-right font-heading text-brand-cobalt">
                                PTS
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-brand-snow-border bg-white">
                            {standings.map((row, idx) => (
                              <tr
                                key={row.team.id}
                                className={
                                  idx === 0 ? "bg-brand-lime/15" : undefined
                                }
                              >
                                <td className="px-4 py-3 font-bold text-brand-ink-muted">
                                  {idx + 1}
                                </td>
                                <td className="px-4 py-3 font-bold text-brand-ink">
                                  <span className="inline-flex items-center gap-2">
                                    <span
                                      className="h-3 w-3 rounded-full border border-black/15"
                                      style={{
                                        backgroundColor: row.team.color,
                                      }}
                                    />
                                    {row.team.name}
                                  </span>
                                </td>
                                <td className="px-2 py-3 text-right">
                                  {row.played}
                                </td>
                                <td className="px-2 py-3 text-right">
                                  {row.w}
                                </td>
                                <td className="px-2 py-3 text-right">
                                  {row.d}
                                </td>
                                <td className="px-2 py-3 text-right">
                                  {row.l}
                                </td>
                                <td className="px-2 py-3 text-right">
                                  {row.gf}
                                </td>
                                <td className="px-2 py-3 text-right font-semibold">
                                  {row.gd > 0 ? `+${row.gd}` : row.gd}
                                </td>
                                <td className="px-4 py-3 text-right font-heading text-base font-bold text-brand-cobalt">
                                  {row.pts}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  {/* Golden Boot & Top Assists */}
                  <div className="lg:col-span-5">
                    <div className="snow-panel h-full overflow-hidden rounded-2xl">
                      <div className="flex items-center gap-2 border-b border-brand-snow-border bg-brand-cobalt-deep px-5 py-3.5 text-brand-snow">
                        <Award className="h-4 w-4 text-brand-lime" />
                        <h3 className="font-heading text-base font-bold uppercase tracking-wider">
                          Golden Boot &amp; Playmakers
                        </h3>
                      </div>

                      {topScorers.length === 0 ? (
                        <p className="p-6 text-center text-xs text-brand-ink-muted">
                          Player stats will appear here once matches are
                          completed.
                        </p>
                      ) : (
                        <div className="divide-y divide-brand-snow-border bg-white">
                          {topScorers.map(([pid, s], i) => {
                            const p = playerById.get(pid);
                            if (!p) return null;
                            return (
                              <Link
                                key={pid}
                                href={`/players/${p.id}`}
                                className="flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-brand-snow-soft"
                              >
                                <div className="flex items-center gap-3">
                                  <span className="font-heading text-sm font-bold text-brand-ink-muted">
                                    #{i + 1}
                                  </span>
                                  <PlayerAvatar
                                    photo={p.photo}
                                    fullName={p.fullName}
                                    jerseyNumber={p.jerseyNumber}
                                    size="sm"
                                  />
                                  <div>
                                    <p className="text-sm font-bold text-brand-ink">
                                      {p.fullName}
                                    </p>
                                    <p className="text-[11px] text-brand-ink-muted">
                                      #{p.jerseyNumber} &middot;{" "}
                                      {p.positionShort}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 text-xs font-bold">
                                  <span className="rounded-md bg-brand-lime px-2 py-0.5 text-brand-ink">
                                    {s.goals}G
                                  </span>
                                  <span className="rounded-md bg-brand-cobalt/12 px-2 py-0.5 text-brand-cobalt">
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

                {/* Matches */}
                {tMatches.length > 0 && (
                  <div className="snow-panel overflow-hidden rounded-2xl">
                    <div className="flex items-center gap-2 border-b border-brand-snow-border bg-brand-cobalt-deep px-5 py-3.5 text-brand-snow">
                      <Calendar className="h-4 w-4 text-brand-lime" />
                      <h3 className="font-heading text-base font-bold uppercase tracking-wider">
                        Matches &amp; Results
                      </h3>
                    </div>
                    <div className="divide-y divide-brand-snow-border bg-white">
                      {tMatches.map((m) => {
                        const tA = teamById.get(m.teamAId);
                        const tB = teamById.get(m.teamBId);
                        const venue = m.venueId
                          ? venueById.get(m.venueId)
                          : null;
                        const mvp = m.mvpPlayerId
                          ? playerById.get(m.mvpPlayerId)
                          : null;
                        return (
                          <div
                            key={m.id}
                            className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge variant="cobalt">{m.stage}</Badge>
                                <span className="font-heading text-lg font-bold text-brand-ink">
                                  {tA?.name ?? "Team A"}{" "}
                                  {m.status === "completed" ? (
                                    <span className="mx-1.5 rounded bg-brand-lime px-2 py-0.5 text-brand-ink">
                                      {m.scoreA} &ndash; {m.scoreB}
                                    </span>
                                  ) : (
                                    <span className="mx-1.5 text-brand-ink-muted">
                                      vs
                                    </span>
                                  )}{" "}
                                  {tB?.name ?? "Team B"}
                                </span>
                              </div>
                              <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-brand-ink-muted">
                                <span>
                                  {formatDate(m.matchDate)} &middot;{" "}
                                  {m.matchTime}
                                </span>
                                {venue && (
                                  <span className="inline-flex items-center gap-1 font-semibold text-brand-cobalt">
                                    <MapPin className="h-3 w-3" />
                                    {venue.name}
                                  </span>
                                )}
                              </p>
                            </div>
                            {mvp && (
                              <Badge variant="default" className="w-fit">
                                <Crown className="h-3 w-3" />
                                MVP: {mvp.fullName}
                              </Badge>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Team Rosters */}
                {tTeams.length > 0 && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {tTeams.map((team) => (
                      <div
                        key={team.id}
                        className="snow-panel rounded-2xl p-5"
                      >
                        <div className="flex items-center justify-between gap-2 border-b border-brand-snow-border pb-3">
                          <div className="flex items-center gap-2">
                            <span
                              className="h-3.5 w-3.5 rounded-full border border-black/20"
                              style={{ backgroundColor: team.color }}
                            />
                            <h4 className="font-heading text-lg font-bold text-brand-ink">
                              {team.name}
                            </h4>
                          </div>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand-ink-muted">
                            <Users className="h-3.5 w-3.5" />
                            {team.playerIds.length}
                          </span>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {team.playerIds.map((pid) => {
                            const p = playerById.get(pid);
                            if (!p) return null;
                            const isCap = team.captainPlayerId === pid;
                            return (
                              <Link
                                key={pid}
                                href={`/players/${p.id}`}
                                className="inline-flex items-center gap-1 rounded-md border border-brand-snow-border bg-brand-snow-soft px-2 py-1 text-xs font-semibold text-brand-ink transition hover:border-brand-cobalt hover:text-brand-cobalt"
                              >
                                <span className="font-heading font-bold text-brand-cobalt">
                                  #{p.jerseyNumber}
                                </span>
                                <span>{p.nickname ?? p.fullName}</span>
                                {isCap && (
                                  <span className="rounded bg-brand-lime px-1 text-[9px] font-bold text-brand-ink">
                                    C
                                  </span>
                                )}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
}

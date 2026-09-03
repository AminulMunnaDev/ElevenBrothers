import { notFound } from "next/navigation";
import players from "../../../data/players.json";
import BackButton from "../../components/BackButton";

export function generateStaticParams() {
  return players.map((p) => ({ id: String(p.id) }));
}

export default async function PlayerProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const player = players.find((p) => String(p.id) === id);

  if (!player) return notFound();

  const { statsLifetime, statsBySeason } = player;
  const goalInvolvements = statsLifetime.goals + statsLifetime.assists;
  const perMatch =
    statsLifetime.matches > 0
      ? (goalInvolvements / statsLifetime.matches).toFixed(2)
      : "0.00";

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <BackButton href="/players" label="Back to Squad" />

      {/* Header */}
      <div className="mt-6 flex flex-col gap-6 border-b border-brand-navy/10 pb-8 sm:flex-row sm:items-center">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-brand-navy font-heading text-4xl font-bold text-brand-gold">
          {player.jerseyNumber}
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {player.positions.map((pos, i) => (
              <span
                key={pos}
                className={`font-heading text-sm font-semibold uppercase tracking-widest ${
                  i === 0 ? "text-brand-blue" : "text-brand-navy-dark/40"
                }`}
              >
                {pos}
                {i < player.positions.length - 1 && (
                  <span className="mx-1 text-brand-navy-dark/20">/</span>
                )}
              </span>
            ))}
            {player.status !== "Active" && (
              <span className="rounded-sm bg-red-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-red-700">
                {player.status}
              </span>
            )}
          </div>
          <h1 className="font-heading text-4xl font-bold text-brand-navy-dark">
            {player.fullName}
          </h1>
          {player.nickname && (
            <p className="text-sm text-brand-navy-dark/50">
              &ldquo;{player.nickname}&rdquo;
            </p>
          )}
          <p className="mt-1 text-sm text-brand-navy-dark/50">
            {player.team} &middot; {player.zone} Zone
            {player.previousTeam && <> &middot; Previously {player.previousTeam}</>}
          </p>
        </div>
      </div>

      {/* Bio info */}
      <dl className="mt-8 grid grid-cols-2 gap-y-4 border-b border-brand-navy/10 pb-8 sm:grid-cols-4">
        <div>
          <dt className="text-xs uppercase tracking-wider text-brand-navy-dark/50">Age</dt>
          <dd className="font-heading text-lg font-bold text-brand-navy-dark">{player.age}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wider text-brand-navy-dark/50">Height</dt>
          <dd className="font-heading text-lg font-bold text-brand-navy-dark">
            {player.height ? `${player.height} cm` : "—"}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wider text-brand-navy-dark/50">Weight</dt>
          <dd className="font-heading text-lg font-bold text-brand-navy-dark">
            {player.weight ? `${player.weight} kg` : "—"}
          </dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wider text-brand-navy-dark/50">Foot</dt>
          <dd className="font-heading text-lg font-bold text-brand-navy-dark">{player.preferredFoot}</dd>
        </div>
      </dl>

      {/* Lifetime stats */}
      <div className="mt-10">
        <h2 className="font-heading text-xl font-bold text-brand-navy-dark">
          Lifetime Stats
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard label="Matches" value={statsLifetime.matches} />
          <StatCard label="Goals" value={statsLifetime.goals} highlight />
          <StatCard label="Assists" value={statsLifetime.assists} highlight />
          <StatCard label="G+A per Match" value={perMatch} />
          <StatCard label="Yellow Cards" value={statsLifetime.yellowCards} tone="warn" />
          <StatCard label="Red Cards" value={statsLifetime.redCards} tone="danger" />
        </div>
      </div>

      {/* Season breakdown */}
      {statsBySeason.length > 0 && (
        <div className="mt-10">
          <h2 className="font-heading text-xl font-bold text-brand-navy-dark">
            Season by Season
          </h2>
          <div className="mt-4 overflow-x-auto rounded-sm border border-brand-navy/10">
            <table className="w-full min-w-[560px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-brand-navy/10 bg-brand-navy text-white">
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
                    key={s.season}
                    className={i % 2 === 0 ? "bg-white" : "bg-brand-navy/[0.02]"}
                  >
                    <td className="px-4 py-3 font-semibold text-brand-navy-dark">{s.season}</td>
                    <td className="px-4 py-3 text-brand-navy-dark/70">{s.competition}</td>
                    <td className="px-4 py-3 text-right text-brand-navy-dark/70">{s.matches}</td>
                    <td className="px-4 py-3 text-right font-semibold text-brand-navy-dark">{s.goals}</td>
                    <td className="px-4 py-3 text-right font-semibold text-brand-navy-dark">{s.assists}</td>
                    <td className="px-4 py-3 text-right text-brand-gold-dark">{s.yellowCards}</td>
                    <td className="px-4 py-3 text-right text-red-600">{s.redCards}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </main>
  );
}

function StatCard({
  label,
  value,
  highlight,
  tone,
}: {
  label: string;
  value: number | string;
  highlight?: boolean;
  tone?: "warn" | "danger";
}) {
  return (
    <div className="rounded-sm border border-brand-navy/10 bg-white p-4">
      <p className="text-xs uppercase tracking-wider text-brand-navy-dark/50">{label}</p>
      <p
        className={`mt-1 font-heading text-2xl font-bold ${
          tone === "warn"
            ? "text-brand-gold-dark"
            : tone === "danger"
            ? "text-red-600"
            : highlight
            ? "text-brand-blue"
            : "text-brand-navy-dark"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
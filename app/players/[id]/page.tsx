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

  const { stats } = player;
  const goalInvolvements = stats.goals + stats.assists;
  const perMatch = stats.matches > 0 ? (goalInvolvements / stats.matches).toFixed(2) : "0.00";

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <BackButton href="/players" label="Back to Squad" />

      {/* Header */}
      <div className="mt-6 flex flex-col gap-6 border-b border-brand-navy/10 pb-8 sm:flex-row sm:items-center">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-brand-navy font-heading text-4xl font-bold text-brand-gold">
          {player.jerseyNumber}
        </div>
        <div>
          <p className="font-heading text-sm font-semibold uppercase tracking-widest text-brand-blue">
            {player.position}
          </p>
          <h1 className="font-heading text-4xl font-bold text-brand-navy-dark">
            {player.name}
          </h1>
          <p className="mt-1 text-sm text-brand-navy-dark/50">
            {player.team} &middot; {player.zone} Zone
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
          <dd className="font-heading text-lg font-bold text-brand-navy-dark">{player.height} cm</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wider text-brand-navy-dark/50">Foot</dt>
          <dd className="font-heading text-lg font-bold text-brand-navy-dark">{player.preferredFoot}</dd>
        </div>
        <div>
          <dt className="text-xs uppercase tracking-wider text-brand-navy-dark/50">Position</dt>
          <dd className="font-heading text-lg font-bold text-brand-navy-dark">{player.positionShort}</dd>
        </div>
      </dl>

      {/* Season stats */}
      <div className="mt-10">
        <h2 className="font-heading text-xl font-bold text-brand-navy-dark">
          Season Stats
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard label="Matches" value={stats.matches} />
          <StatCard label="Goals" value={stats.goals} highlight />
          <StatCard label="Assists" value={stats.assists} highlight />
          <StatCard label="G+A per Match" value={perMatch} />
          <StatCard label="Yellow Cards" value={stats.yellowCards} tone="warn" />
          <StatCard label="Red Cards" value={stats.redCards} tone="danger" />
          {stats.cleanSheets !== undefined && (
            <StatCard label="Clean Sheets" value={stats.cleanSheets} highlight />
          )}
        </div>
      </div>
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
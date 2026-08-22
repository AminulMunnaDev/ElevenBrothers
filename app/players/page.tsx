import Link from "next/link";
import players from "../../data/players.json";
import PlayerTable from "./PlayerTable";
import BackButton from "../components/BackButton";

export default function PlayersPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <BackButton href="/" label="Back to Home" />
      <p className="mt-6 font-heading text-sm font-semibold uppercase tracking-widest text-brand-blue">
        Mohammadpur Zone
      </p>
      <h1 className="mt-2 font-heading text-4xl font-bold text-brand-navy-dark">
        Squad
      </h1>
      <p className="mt-3 max-w-xl text-brand-navy-dark/60">
        {players.length} registered players. Click a column to sort, click a
        name for the full profile.
      </p>

      <PlayerTable players={players} />
    </main>
  );
}
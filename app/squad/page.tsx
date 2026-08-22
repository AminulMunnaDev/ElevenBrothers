import venues from "../../data/venues.json";
import BackButton from "../components/BackButton";

export default function VenuesPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <BackButton href="/" label="Back to Home" />
      <p className="mt-6 font-heading text-sm font-semibold uppercase tracking-widest text-brand-blue">
        Mohammadpur Zone
      </p>
      <h1 className="mt-2 font-heading text-4xl font-bold text-brand-navy-dark">
        Venues
      </h1>
      <p className="mt-3 max-w-xl text-brand-navy-dark/60">
        Every Thursday from 9:00 PM to 10:30 PM, the Mohammadpur squad takes
        the pitch at one of these grounds.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
        {venues.map((v) => (
          <div
            key={v.id}
            className="rounded-sm border border-brand-navy/10 bg-white p-6 shadow-sm transition hover:border-brand-gold"
          >
            <div className="flex items-start justify-between">
              <h2 className="font-heading text-xl font-bold text-brand-navy-dark">
                {v.name}
              </h2>
              <span className="rounded-sm bg-brand-navy px-2 py-1 text-xs font-semibold text-brand-gold">
                {v.area}
              </span>
            </div>
            <p className="mt-2 text-sm text-brand-navy-dark/60">{v.address}</p>

            <dl className="mt-4 grid grid-cols-2 gap-y-2 text-sm">
              <dt className="text-brand-navy-dark/50">Surface</dt>
              <dd className="text-brand-navy-dark">{v.surface}</dd>
              <dt className="text-brand-navy-dark/50">Format</dt>
              <dd className="text-brand-navy-dark">{v.capacity}</dd>
              <dt className="text-brand-navy-dark/50">Play day</dt>
              <dd className="text-brand-navy-dark">{v.playDay}</dd>
              <dt className="text-brand-navy-dark/50">Time</dt>
              <dd className="text-brand-navy-dark">{v.playTime}</dd>
            </dl>

            <p className="mt-4 border-t border-brand-navy/10 pt-3 text-xs text-brand-navy-dark/50">
              {v.notes}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}
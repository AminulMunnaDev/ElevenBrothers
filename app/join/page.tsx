import BackButton from "../components/BackButton";
import JoinForm from "./JoinForm";

export default function JoinPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <BackButton href="/" label="Back to Home" />

      <p className="mt-6 font-heading text-sm font-semibold uppercase tracking-widest text-brand-blue">
        11 Brothers FC
      </p>
      <h1 className="mt-2 font-heading text-4xl font-bold text-brand-navy-dark">
        Join the Club
      </h1>
      <p className="mt-3 max-w-xl text-brand-navy-dark/60">
        Play with us every Thursday, 9:00 PM &ndash; 10:30 PM at our Go 7
        grounds in Mohammadpur. Fill out the form below or reach us directly.
      </p>

      {/* Contact cards */}
      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <ContactCard label="WhatsApp" value="+880 1XX-XXXXXXX" href="https://wa.me/8801XXXXXXXXX" />
        <ContactCard label="Phone" value="+880 1XX-XXXXXXX" href="tel:+8801XXXXXXXXX" />
        <ContactCard label="Facebook" value="@11BrothersFC" href="https://facebook.com" />
      </div>

      {/* Form */}
      <div className="mt-12 rounded-sm border border-brand-navy/10 bg-white p-6 sm:p-8">
        <h2 className="font-heading text-xl font-bold text-brand-navy-dark">
          Send an Inquiry
        </h2>
        <p className="mt-1 text-sm text-brand-navy-dark/50">
          This opens WhatsApp with your details pre-filled &mdash; just hit
          send there.
        </p>
        <JoinForm />
      </div>
    </main>
  );
}

function ContactCard({
  label,
  value,
  href,
}: {
  label: string;
  value: string;
  href: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-sm border border-brand-navy/10 bg-white p-4 transition hover:border-brand-gold"
    >
      <p className="text-xs uppercase tracking-wider text-brand-navy-dark/50">{label}</p>
      <p className="mt-1 font-heading font-semibold text-brand-navy-dark">{value}</p>
    </a>
  );
}
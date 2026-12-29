import Link from "next/link";
import { ArrowRight, MessageCircle, Phone, Share2, UserPlus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import KineticText from "../components/KineticText";
import SpotlightCard from "../components/SpotlightCard";
import JoinForm from "./JoinForm";

export default function JoinPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-14">
      <div>
        <Badge variant="default">11 Brothers FC</Badge>
        <KineticText
          as="h1"
          triggerOnScroll={false}
          className="mt-3 font-heading text-4xl font-bold uppercase text-brand-snow sm:text-5xl"
        >
          Join the Club
        </KineticText>
        <p className="mt-3 max-w-xl text-brand-snow/75">
          Play with us every Thursday, 9:00 PM &ndash; 10:30 PM at our Go 7
          grounds in Mohammadpur. Fill out the form below or reach us directly.
        </p>
      </div>

      {/* Direct Player Registration CTA */}
      <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border-2 border-brand-lime bg-brand-cobalt-deep p-5 text-brand-snow sm:flex-row sm:items-center">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-lime">
            <UserPlus className="h-4 w-4" />
            Ready to Register Officially?
          </p>
          <p className="mt-1 text-sm text-brand-snow/80">
            Create your player account with full details &amp; bKash reference
            ID for instant squad approval.
          </p>
        </div>
        <Link
          href="/account"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-brand-lime px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-brand-ink transition hover:bg-brand-lime-bright"
        >
          Open Player Portal
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Contact cards */}
      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <ContactCard
          icon={<MessageCircle className="h-4 w-4 text-brand-lime" />}
          label="WhatsApp"
          value="+880 1XX-XXXXXXX"
          href="https://wa.me/8801XXXXXXXXX"
        />
        <ContactCard
          icon={<Phone className="h-4 w-4 text-brand-lime" />}
          label="Phone"
          value="+880 1XX-XXXXXXX"
          href="tel:+8801XXXXXXXXX"
        />
        <ContactCard
          icon={<Share2 className="h-4 w-4 text-brand-lime" />}
          label="Facebook"
          value="@11BrothersFC"
          href="https://facebook.com"
        />
      </div>

      {/* Snow White Form Card */}
      <SpotlightCard surface="snow" glowColor="cobalt" className="mt-10 p-6 sm:p-8">
        <h2 className="font-heading text-2xl font-bold uppercase text-brand-ink">
          Send an Inquiry
        </h2>
        <p className="mt-1 text-sm text-brand-ink-muted">
          Your details will be saved directly to our club roster inquiries, and
          you can also follow up on WhatsApp.
        </p>
        <JoinForm />
      </SpotlightCard>
    </main>
  );
}

function ContactCard({
  icon,
  label,
  value,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="block focus-visible:outline-none"
    >
      <SpotlightCard surface="cobalt" glowColor="lime" className="p-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-snow/75">
          {icon}
          <span>{label}</span>
        </div>
        <p className="mt-2 font-heading text-lg font-bold text-brand-snow">
          {value}
        </p>
      </SpotlightCard>
    </a>
  );
}

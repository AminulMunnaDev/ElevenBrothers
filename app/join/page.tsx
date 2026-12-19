import { MessageCircle, Phone, Share2 } from "lucide-react";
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
          className="mt-3 font-heading text-4xl font-bold uppercase text-white sm:text-5xl"
        >
          Join the Club
        </KineticText>
        <p className="mt-3 max-w-xl text-white/60">
          Play with us every Thursday, 9:00 PM &ndash; 10:30 PM at our Go 7
          grounds in Mohammadpur. Fill out the form below or reach us directly.
        </p>
      </div>

      {/* Contact cards */}
      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <ContactCard
          icon={<MessageCircle className="h-4 w-4 text-brand-gold" />}
          label="WhatsApp"
          value="+880 1XX-XXXXXXX"
          href="https://wa.me/8801XXXXXXXXX"
        />
        <ContactCard
          icon={<Phone className="h-4 w-4 text-brand-blue-light" />}
          label="Phone"
          value="+880 1XX-XXXXXXX"
          href="tel:+8801XXXXXXXXX"
        />
        <ContactCard
          icon={<Share2 className="h-4 w-4 text-brand-gold" />}
          label="Facebook"
          value="@11BrothersFC"
          href="https://facebook.com"
        />
      </div>

      {/* Form */}
      <SpotlightCard glowColor="gold" className="mt-10 p-6 sm:p-8">
        <h2 className="font-heading text-2xl font-bold uppercase text-white">
          Send an Inquiry
        </h2>
        <p className="mt-1 text-sm text-white/55">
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
      <SpotlightCard glowColor="blue" className="p-4">
        <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-white/50">
          {icon}
          <span>{label}</span>
        </div>
        <p className="mt-2 font-heading text-lg font-semibold text-white">
          {value}
        </p>
      </SpotlightCard>
    </a>
  );
}

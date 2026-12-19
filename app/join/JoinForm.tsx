"use client";

import { useState, useTransition } from "react";
import { motion } from "motion/react";
import { CheckCircle2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { submitJoinRequest } from "./actions";

const WHATSAPP_NUMBER = "8801XXXXXXXXX"; // TODO: replace with the club's real WhatsApp number (no + or spaces)

const positions = [
  "Goalkeeper",
  "Centre-Back",
  "Left-Back",
  "Right-Back",
  "Defensive Midfield",
  "Central Midfield",
  "Attacking Midfield",
  "Left Winger",
  "Right Winger",
  "Centre-Forward",
  "Not sure yet",
];

export default function JoinForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [position, setPosition] = useState(positions[0]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const text = `Hi 11 Brothers FC, I'd like to join the squad.%0A%0AName: ${encodeURIComponent(
      name
    )}%0APhone: ${encodeURIComponent(phone)}%0APreferred Position: ${encodeURIComponent(
      position
    )}%0AMessage: ${encodeURIComponent(message)}`;
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;

    startTransition(async () => {
      const res = await submitJoinRequest({
        name,
        phone,
        preferredPosition: position,
        message,
      });

      if (!res.ok) {
        setError(res.error);
        return;
      }

      setWhatsappUrl(url);
      setName("");
      setPhone("");
      setPosition(positions[0]);
      setMessage("");
    });
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-red-400/35 bg-red-500/15 px-4 py-3 text-sm text-red-200"
        >
          {error}
        </motion.p>
      )}

      {whatsappUrl && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-4 text-sm text-emerald-100"
        >
          <p className="flex items-center gap-2 font-semibold text-emerald-200">
            <CheckCircle2 className="h-4 w-4" />
            Inquiry saved!
          </p>
          <p className="mt-1 text-emerald-100/80">
            Your details have been recorded in our database. You can also send
            them directly on WhatsApp:
          </p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-brand-navy-dark transition hover:bg-emerald-400"
          >
            Open in WhatsApp
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </motion.div>
      )}

      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-white/60">
          Name
        </label>
        <Input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          type="text"
          placeholder="Your full name"
          className="mt-1.5"
        />
      </div>

      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-white/60">
          Phone Number
        </label>
        <Input
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          type="tel"
          placeholder="01XXXXXXXXX"
          className="mt-1.5"
        />
      </div>

      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-white/60">
          Preferred Position
        </label>
        <select
          value={position}
          onChange={(e) => setPosition(e.target.value)}
          className="mt-1.5 flex h-10 w-full rounded-lg border border-white/15 bg-brand-navy-dark/80 px-3.5 py-2 text-sm text-white backdrop-blur-sm transition-colors focus:border-brand-gold/80 focus:outline-none focus:ring-2 focus:ring-brand-gold/25"
        >
          {positions.map((p) => (
            <option key={p} value={p} className="bg-brand-navy-dark text-white">
              {p}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-white/60">
          Message (optional)
        </label>
        <Textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={3}
          placeholder="Tell us a bit about your football background..."
          className="mt-1.5"
        />
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={isPending}
        className="w-full sm:w-auto"
      >
        {isPending ? "Saving..." : "Submit Inquiry"}
      </Button>
    </form>
  );
}

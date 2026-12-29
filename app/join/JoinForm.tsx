"use client";

import { useState, useTransition } from "react";
import { motion } from "motion/react";
import { CheckCircle2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { submitJoinRequest } from "./actions";

const WHATSAPP_NUMBER = "8801XXXXXXXXX";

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
          className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {error}
        </motion.p>
      )}

      {whatsappUrl && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border-2 border-brand-cobalt bg-brand-cobalt-deep px-4 py-4 text-sm text-brand-snow"
        >
          <p className="flex items-center gap-2 font-bold text-brand-lime">
            <CheckCircle2 className="h-4 w-4" />
            Inquiry saved!
          </p>
          <p className="mt-1 text-brand-snow/80">
            Your details have been recorded in our database. You can also send
            them directly on WhatsApp:
          </p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-brand-lime px-4 py-2 text-xs font-bold text-brand-ink transition hover:bg-brand-lime-bright"
          >
            Open in WhatsApp
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </motion.div>
      )}

      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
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
        <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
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
        <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
          Preferred Position
        </label>
        <select
          value={position}
          onChange={(e) => setPosition(e.target.value)}
          className="mt-1.5 flex h-10 w-full rounded-lg border border-brand-snow-border bg-white px-3.5 py-2 text-sm text-brand-ink transition-colors focus:border-brand-cobalt focus:outline-none focus:ring-2 focus:ring-brand-lime/60"
        >
          {positions.map((p) => (
            <option key={p} value={p} className="bg-white text-brand-ink">
              {p}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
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

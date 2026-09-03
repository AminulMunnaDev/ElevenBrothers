"use client";

import { useState } from "react";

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

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = `Hi 11 Brothers FC, I'd like to join the squad.%0A%0AName: ${encodeURIComponent(
      name
    )}%0APhone: ${encodeURIComponent(phone)}%0APreferred Position: ${encodeURIComponent(
      position
    )}%0AMessage: ${encodeURIComponent(message)}`;
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
    window.open(url, "_blank");
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-brand-navy-dark/50">
          Name
        </label>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          type="text"
          placeholder="Your full name"
          className="mt-1 w-full rounded-sm border border-brand-navy/15 px-3 py-2 text-sm text-brand-navy-dark outline-none focus:border-brand-blue"
        />
      </div>

      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-brand-navy-dark/50">
          Phone Number
        </label>
        <input
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          type="tel"
          placeholder="01XXXXXXXXX"
          className="mt-1 w-full rounded-sm border border-brand-navy/15 px-3 py-2 text-sm text-brand-navy-dark outline-none focus:border-brand-blue"
        />
      </div>

      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-brand-navy-dark/50">
          Preferred Position
        </label>
        <select
          value={position}
          onChange={(e) => setPosition(e.target.value)}
          className="mt-1 w-full rounded-sm border border-brand-navy/15 px-3 py-2 text-sm text-brand-navy-dark outline-none focus:border-brand-blue"
        >
          {positions.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-xs font-semibold uppercase tracking-wider text-brand-navy-dark/50">
          Message (optional)
        </label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={3}
          placeholder="Tell us a bit about your football background..."
          className="mt-1 w-full rounded-sm border border-brand-navy/15 px-3 py-2 text-sm text-brand-navy-dark outline-none focus:border-brand-blue"
        />
      </div>

      <button
        type="submit"
        className="w-full rounded-sm bg-brand-gold px-6 py-3 font-semibold text-brand-navy-dark transition hover:bg-brand-gold-light sm:w-auto"
      >
        Send via WhatsApp
      </button>
    </form>
  );
}
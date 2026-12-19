"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Command, Shield } from "lucide-react";

const navLinks = [
  { href: "/#about", label: "About", match: null },
  { href: "/squad", label: "Squad", match: "/squad" },
  { href: "/players", label: "Players", match: "/players" },
  { href: "/fixtures", label: "Fixtures", match: "/fixtures" },
  { href: "/gallery", label: "Gallery", match: "/gallery" },
  { href: "/venues", label: "Venues", match: "/venues" },
];

export default function Navbar() {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  // Admin dashboard uses its own dedicated Tactical War-Room layout & sidebar
  if (isAdmin) return null;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-brand-navy-dark/82 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
        <Link
          href="/"
          className="group flex items-center gap-3 focus-visible:outline-none"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-brand-navy/70 p-1 shadow-[0_0_20px_rgba(30,79,216,0.35)] transition group-hover:border-brand-gold/50">
            <Image
              src="/logo.png"
              alt="11 Brothers FC crest"
              width={34}
              height={34}
            />
          </div>
          <div className="flex flex-col">
            <span className="font-heading text-lg leading-none tracking-wider text-white">
              11 BROTHERS FC
            </span>
            <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-brand-gold/80">
              Mohammadpur Zone
            </span>
          </div>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-1 rounded-full border border-white/10 bg-brand-navy/45 p-1 md:flex">
          {navLinks.map((item) => {
            const isActive =
              item.match !== null &&
              (pathname === item.match || pathname.startsWith(`${item.match}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "text-brand-navy-dark"
                    : "text-white/70 hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-brand-gold shadow-[0_0_18px_rgba(245,166,35,0.4)]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {!isAdmin && (
            <button
              type="button"
              onClick={() =>
                window.dispatchEvent(new CustomEvent("open-quick-jump"))
              }
              title="Quick Jump (Ctrl+K)"
              aria-label="Open quick jump menu (Ctrl+K)"
              className="hidden items-center gap-1 rounded-lg border border-white/15 bg-brand-navy/50 px-2.5 py-2 text-xs font-medium text-white/70 transition hover:border-brand-blue-light/60 hover:text-white lg:inline-flex"
            >
              <Command className="h-3.5 w-3.5 text-brand-blue-light" />
              <span>K</span>
            </button>
          )}

          <Link
            href="/admin"
            title="Admin Dashboard"
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold uppercase tracking-wider transition ${
              isAdmin
                ? "border-brand-gold bg-brand-gold/15 text-brand-gold-light"
                : "border-white/15 bg-brand-navy/50 text-white/75 hover:border-brand-gold/50 hover:text-white"
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Admin</span>
          </Link>

          <Link
            href="/join"
            className="rounded-lg bg-brand-gold px-4 py-2 text-sm font-semibold text-brand-navy-dark shadow-[0_0_20px_rgba(245,166,35,0.28)] transition hover:bg-brand-gold-light hover:shadow-[0_0_28px_rgba(245,166,35,0.45)]"
          >
            Join the Club
          </Link>
        </div>
      </nav>
    </header>
  );
}

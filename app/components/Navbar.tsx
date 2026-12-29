"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeftRight,
  ChevronDown,
  Image as ImageIcon,
  MapPin,
  Search,
  Shield,
  UserPlus,
} from "lucide-react";

const primaryLinks = [
  { href: "/squad", label: "Squad", match: "/squad" },
  { href: "/players", label: "Players", match: "/players" },
  { href: "/tournaments", label: "Tournaments", match: "/tournaments" },
  { href: "/weekly", label: "8v8", match: "/weekly" },
  { href: "/fixtures", label: "Fixtures", match: "/fixtures" },
];

const moreLinks = [
  {
    href: "/gallery",
    label: "Matchday Gallery",
    hint: "Photos & lightbox",
    match: "/gallery",
    Icon: ImageIcon,
  },
  {
    href: "/venues",
    label: "Home Venues",
    hint: "Mohammadpur Go 7 maps",
    match: "/venues",
    Icon: MapPin,
  },
  {
    href: "/join",
    label: "Quick Inquiry",
    hint: "WhatsApp & club info",
    match: "/join",
    Icon: UserPlus,
  },
  {
    href: "/",
    label: "Switch Dhaka Zone",
    hint: "Mohammadpur, Uttara, Mirpur, Demra",
    match: "/",
    Icon: ArrowLeftRight,
  },
];

export default function Navbar() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  const isAdmin = pathname.startsWith("/admin");
  const isWelcome = pathname === "/";

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMoreOpen(false);
    }
    if (moreOpen) {
      window.addEventListener("mousedown", handleOutside);
      window.addEventListener("keydown", handleKey);
    }
    return () => {
      window.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [moreOpen]);

  if (isAdmin || isWelcome) return null;

  const isMoreActive =
    pathname.startsWith("/gallery") ||
    pathname.startsWith("/venues") ||
    pathname.startsWith("/join");

  return (
    <header className="sticky top-0 z-50 px-4 pt-3.5 pb-1.5 sm:px-6 lg:px-8">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-2xl border border-brand-snow/22 bg-brand-cobalt-deep/58 px-4 py-2.5 shadow-[0_14px_40px_rgba(0,15,52,0.45),inset_0_1px_0_rgba(248,250,255,0.22)] backdrop-blur-2xl backdrop-saturate-150 sm:px-5"
      >
        {/* Left: Brand Crest + Integrated Zone Switcher */}
        <div className="flex shrink-0 items-center gap-3">
          <Link
            href="/mohammadpur"
            className="group relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-brand-snow/35 bg-brand-snow p-1 shadow-[0_6px_18px_rgba(0,18,62,0.35)] transition hover:border-brand-lime"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="11 Brothers FC crest"
              className="h-8 w-8 object-contain"
            />
          </Link>
          <div className="flex flex-col">
            <Link
              href="/mohammadpur"
              className="font-heading text-base font-bold leading-none tracking-wider text-brand-snow transition hover:text-brand-lime sm:text-lg"
            >
              11 BROTHERS FC
            </Link>
            <Link
              href="/"
              title="Switch Dhaka Zone"
              className="mt-1 inline-flex w-fit items-center gap-1 text-[10px] font-bold uppercase tracking-[0.18em] text-brand-lime transition hover:text-brand-lime-bright"
            >
              <span>Mohammadpur Zone</span>
              <ArrowLeftRight className="h-2.5 w-2.5 opacity-80" />
            </Link>
          </div>
        </div>

        {/* Center: Clean 5 Primary Links + Frosted "More" Dropdown */}
        <div className="hidden items-center gap-0.5 rounded-full border border-brand-snow/16 bg-brand-snow/[0.07] p-1 backdrop-blur-md lg:flex">
          {primaryLinks.map((item) => {
            const isActive =
              pathname === item.match || pathname.startsWith(`${item.match}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                  isActive
                    ? "text-brand-ink"
                    : "text-brand-snow/85 hover:text-brand-snow"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-brand-lime shadow-[0_4px_16px_rgba(245,184,46,0.45)]"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}

          {/* More Dropdown (Gallery, Venues, Quick Inquiry, Switch Zone) */}
          <div ref={moreRef} className="relative">
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-expanded={moreOpen}
              aria-haspopup="menu"
              className={`relative inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors cursor-pointer ${
                isMoreActive
                  ? "bg-brand-lime text-brand-ink shadow-[0_4px_16px_rgba(245,184,46,0.45)]"
                  : "text-brand-snow/85 hover:text-brand-snow"
              }`}
            >
              <span>More</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  moreOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <AnimatePresence>
              {moreOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                  role="menu"
                  className="absolute right-0 mt-3 w-64 overflow-hidden rounded-2xl border border-brand-snow/25 bg-brand-cobalt-deep/92 p-1.5 text-brand-snow shadow-[0_20px_50px_rgba(0,15,52,0.65)] backdrop-blur-2xl"
                >
                  {moreLinks.map(({ href, label, hint, match, Icon }) => {
                    const active =
                      match !== "/" &&
                      (pathname === match || pathname.startsWith(`${match}/`));
                    return (
                      <Link
                        key={href}
                        href={href}
                        role="menuitem"
                        onClick={() => setMoreOpen(false)}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 transition ${
                          active
                            ? "bg-brand-lime text-brand-ink"
                            : "text-brand-snow/90 hover:bg-brand-snow/12"
                        }`}
                      >
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                            active
                              ? "bg-brand-cobalt-deep text-brand-lime"
                              : "bg-brand-snow/10 text-brand-lime"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold uppercase tracking-wider">
                            {label}
                          </p>
                          <p
                            className={`truncate text-[11px] ${
                              active
                                ? "text-brand-cobalt-deep/80"
                                : "text-brand-snow/60"
                            }`}
                          >
                            {hint}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right: Compact Icon Utilities + Primary CTA */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() =>
              window.dispatchEvent(new CustomEvent("open-quick-jump"))
            }
            title="Quick Jump (Ctrl+K)"
            aria-label="Open quick jump menu (Ctrl+K)"
            className="hidden h-9 w-9 items-center justify-center rounded-xl border border-brand-snow/20 bg-brand-snow/[0.08] text-brand-snow/90 backdrop-blur-md transition hover:border-brand-lime hover:bg-brand-snow/16 hover:text-brand-lime sm:inline-flex cursor-pointer"
          >
            <Search className="h-4 w-4" />
          </button>

          <Link
            href="/admin"
            title="Admin & Moderator Dashboard"
            aria-label="Admin Dashboard"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-brand-snow/22 bg-brand-snow/[0.09] text-brand-snow backdrop-blur-md transition hover:border-brand-lime hover:bg-brand-snow/16 hover:text-brand-lime"
          >
            <Shield className="h-4 w-4" />
          </Link>

          <Link
            href="/account"
            className="whitespace-nowrap rounded-xl bg-brand-lime px-4 py-2 text-xs font-bold uppercase tracking-wider text-brand-ink shadow-[0_6px_20px_rgba(245,184,46,0.36)] transition hover:bg-brand-lime-bright hover:shadow-[0_8px_28px_rgba(245,184,46,0.52)] sm:text-sm sm:normal-case sm:tracking-normal"
          >
            Player Portal
          </Link>
        </div>
      </nav>
    </header>
  );
}

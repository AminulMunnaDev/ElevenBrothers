"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUp,
  Calendar,
  Command,
  Home,
  Image as ImageIcon,
  MapPin,
  Search,
  Shield,
  Trophy,
  UserPlus,
  Users,
  X,
} from "lucide-react";

type QuickRoute = {
  href: string;
  label: string;
  hint: string;
  match: string;
  dock?: boolean;
  Icon: React.ComponentType<{ className?: string }>;
};

const ROUTES: QuickRoute[] = [
  { href: "/", label: "Home", hint: "Club hub & live ticker", match: "/", dock: true, Icon: Home },
  { href: "/squad", label: "Squad", hint: "Season record & zone radar", match: "/squad", dock: true, Icon: Trophy },
  { href: "/players", label: "Players", hint: "50-player roster & 3D cards", match: "/players", dock: true, Icon: Users },
  { href: "/fixtures", label: "Fixtures", hint: "Upcoming matches & results", match: "/fixtures", dock: true, Icon: Calendar },
  { href: "/gallery", label: "Gallery", hint: "Matchday photos & lightbox", match: "/gallery", dock: true, Icon: ImageIcon },
  { href: "/venues", label: "Venues", hint: "Mohammadpur Go 7 grounds", match: "/venues", dock: true, Icon: MapPin },
  { href: "/join", label: "Join Club", hint: "Submit a squad inquiry", match: "/join", Icon: UserPlus },
  { href: "/admin", label: "Admin", hint: "Club backend dashboard", match: "/admin", Icon: Shield },
];

export default function TacticalDock() {
  const pathname = usePathname();
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const [scrollPct, setScrollPct] = useState(0);
  const [showDesktopTopBtn, setShowDesktopTopBtn] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    if (isAdmin) return;

    function updateProgress() {
      const scrollTop = window.scrollY;
      setShowDesktopTopBtn(scrollTop > 220);
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) {
        setScrollPct(0);
      } else {
        setScrollPct(Math.min(1, Math.max(0, scrollTop / maxScroll)));
      }
    }

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [isAdmin, pathname]);

  useEffect(() => {
    if (isAdmin) return;

    function openPalette() {
      setQuery("");
      setSelectedIndex(0);
      setPaletteOpen(true);
    }

    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((open) => !open);
        setQuery("");
        setSelectedIndex(0);
      } else if (e.key === "Escape") {
        setPaletteOpen(false);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("open-quick-jump", openPalette);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("open-quick-jump", openPalette);
    };
  }, [isAdmin]);

  const filteredRoutes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ROUTES;
    return ROUTES.filter(
      (r) =>
        r.label.toLowerCase().includes(q) ||
        r.hint.toLowerCase().includes(q)
    );
  }, [query]);

  if (isAdmin) return null;

  const dockRoutes = ROUTES.filter((r) => r.dock);
  const ringRadius = 15;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - scrollPct);

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }

  function handlePaletteKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (filteredRoutes.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) => (i + 1) % filteredRoutes.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex(
        (i) => (i - 1 + filteredRoutes.length) % filteredRoutes.length
      );
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filteredRoutes[selectedIndex] ?? filteredRoutes[0];
      if (target) {
        setPaletteOpen(false);
        router.push(target.href);
      }
    }
  }

  return (
    <>
      {/* Mobile-only Floating Bottom Dock */}
      <div className="pointer-events-none fixed inset-x-0 bottom-3.5 z-40 flex justify-center px-3 md:hidden">
        <nav
          aria-label="Mobile quick navigation"
          className="pointer-events-auto flex items-center gap-0.5 rounded-full border border-white/15 bg-brand-navy-dark/90 p-1.5 shadow-[0_16px_45px_rgba(3,9,26,0.8)] backdrop-blur-xl"
        >
          {dockRoutes.map(({ href, label, match, Icon }) => {
            const isActive =
              match === "/"
                ? pathname === "/"
                : pathname === match || pathname.startsWith(`${match}/`);
            return (
              <Link
                key={href}
                href={href}
                aria-label={label}
                title={label}
                className={`relative flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                  isActive
                    ? "text-brand-navy-dark"
                    : "text-white/65 hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="mobile-dock-active"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-brand-gold shadow-[0_0_14px_rgba(245,166,35,0.4)]"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4 shrink-0" />
              </Link>
            );
          })}

          <div aria-hidden className="mx-1 h-5 w-px bg-white/12" />

          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedIndex(0);
              setPaletteOpen(true);
            }}
            aria-label="Open quick jump menu"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-brand-navy/70 text-brand-blue-light transition hover:border-brand-blue-light/60"
          >
            <Command className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll to top"
            className="relative flex h-9 w-9 items-center justify-center rounded-full bg-brand-navy/80 text-white/80 transition hover:text-brand-gold"
          >
            <svg
              className="absolute inset-0 h-9 w-9 -rotate-90"
              viewBox="0 0 36 36"
              aria-hidden
            >
              <circle
                cx="18"
                cy="18"
                r={13}
                fill="none"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="2.2"
              />
              <circle
                cx="18"
                cy="18"
                r={13}
                fill="none"
                stroke="#f5a623"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 13}
                strokeDashoffset={2 * Math.PI * 13 * (1 - scrollPct)}
              />
            </svg>
            <ArrowUp className="relative z-10 h-3.5 w-3.5" />
          </button>
        </nav>
      </div>

      {/* Desktop-only Floating Scroll-to-Top Progress Button (appears on scroll) */}
      <AnimatePresence>
        {showDesktopTopBtn && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.85, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 12 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            onClick={scrollToTop}
            aria-label="Scroll to top"
            title="Scroll to top"
            className="fixed bottom-6 right-6 z-40 hidden h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-brand-navy-dark/90 text-white/85 shadow-[0_12px_32px_rgba(3,9,26,0.7)] backdrop-blur-xl transition hover:border-brand-gold/60 hover:text-brand-gold md:flex"
          >
            <svg
              className="absolute inset-0 h-11 w-11 -rotate-90"
              viewBox="0 0 40 40"
              aria-hidden
            >
              <circle
                cx="20"
                cy="20"
                r={ringRadius}
                fill="none"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="2.4"
              />
              <circle
                cx="20"
                cy="20"
                r={ringRadius}
                fill="none"
                stroke="#f5a623"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
              />
            </svg>
            <ArrowUp className="relative z-10 h-4 w-4" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Quick Jump Command Palette Modal (Ctrl+K / Cmd+K) */}
      <AnimatePresence>
        {paletteOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setPaletteOpen(false)}
            className="fixed inset-0 z-[90] flex items-start justify-center bg-brand-navy-dark/80 px-4 pt-24 backdrop-blur-md"
          >
            <motion.div
              data-lenis-prevent
              initial={{ opacity: 0, scale: 0.96, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: -6 }}
              transition={{ type: "spring", stiffness: 360, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/15 bg-brand-navy-dark/95 shadow-[0_25px_70px_rgba(0,0,0,0.7)]"
            >
              <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
                <Search className="h-4 w-4 text-brand-gold" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSelectedIndex(0);
                  }}
                  onKeyDown={handlePaletteKeyDown}
                  placeholder="Jump to squad, players, fixtures, venues..."
                  className="w-full bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setPaletteOpen(false)}
                  aria-label="Close quick jump"
                  className="rounded-md p-1 text-white/50 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto p-2">
                {filteredRoutes.length === 0 ? (
                  <p className="px-4 py-8 text-center text-sm text-white/45">
                    No matching destinations.
                  </p>
                ) : (
                  filteredRoutes.map(({ href, label, hint, Icon }, idx) => {
                    const highlighted = idx === selectedIndex;
                    return (
                      <button
                        type="button"
                        key={href}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        onClick={() => {
                          setPaletteOpen(false);
                          router.push(href);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left transition ${
                          highlighted
                            ? "bg-brand-blue/30 text-white"
                            : "text-white/75 hover:bg-white/[0.05]"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-8 w-8 items-center justify-center rounded-lg border ${
                              highlighted
                                ? "border-brand-gold/50 bg-brand-gold/15 text-brand-gold"
                                : "border-white/10 bg-brand-navy/60 text-white/65"
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="font-heading text-sm font-semibold uppercase tracking-wide">
                              {label}
                            </p>
                            <p className="text-xs text-white/45">{hint}</p>
                          </div>
                        </div>
                        <span className="font-mono text-[11px] text-white/35">
                          {href}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="flex items-center justify-between border-t border-white/10 px-4 py-2 text-[11px] text-white/40">
                <span>↑↓ Navigate &middot; Enter Open</span>
                <span>Esc Close</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

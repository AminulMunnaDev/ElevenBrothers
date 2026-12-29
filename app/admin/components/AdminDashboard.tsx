"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  ArrowRight,
  Award,
  BarChart3,
  Calendar,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Crown,
  Database,
  ExternalLink,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import type { AdminSession } from "@/lib/admin-auth";
import PlayerAvatar from "@/app/components/PlayerAvatar";
import { logoutAdmin } from "../actions";
import LogoutConfirmDialog from "./LogoutConfirmDialog";
import PlayersManager, { type AdminPlayer } from "./PlayersManager";
import FixturesManager, { type AdminFixture } from "./FixturesManager";
import VenuesManager, { type AdminVenue } from "./VenuesManager";
import RegistrationsManager, {
  type AdminRegistration,
} from "./RegistrationsManager";
import ModeratorsManager, { type AdminModerator } from "./ModeratorsManager";
import TournamentsManager, {
  type AdminTournament,
  type AdminTournamentMatch,
  type AdminTournamentTeam,
} from "./TournamentsManager";
import WeeklyGamesManager, {
  type AdminWeeklyGame,
} from "./WeeklyGamesManager";
import {
  GalleryManager,
  JoinRequestsManager,
  TeamStatsManager,
  type AdminJoinRequest,
  type AdminPhoto,
  type AdminTeam,
} from "./TeamGalleryRequestsManager";

type TabId =
  | "overview"
  | "players"
  | "approvals"
  | "tournaments"
  | "weekly"
  | "fixtures"
  | "venues"
  | "analytics"
  | "gallery"
  | "requests"
  | "moderators"
  | "settings";

const TAB_META: Record<TabId, { title: string; subtitle: string }> = {
  overview: {
    title: "Command Overview",
    subtitle: "Priority approvals, upcoming matchday, leadership, and club pulse.",
  },
  players: {
    title: "Squad Management",
    subtitle: "Register players, upload portraits, contacts, and match stats.",
  },
  approvals: {
    title: "Player Approvals (bKash)",
    subtitle:
      "Verify bKash reference numbers and approve new players into the official squad.",
  },
  tournaments: {
    title: "Tournaments & Pro Stats",
    subtitle:
      "Create multi-team tournaments using registered players with live points tables.",
  },
  weekly: {
    title: "Weekly 8 vs 8 Zone Games",
    subtitle:
      "Draft 8v8 teams strictly from each zone's registered players and track stats.",
  },
  fixtures: {
    title: "Matches & Results",
    subtitle: "Schedule Thursday fixtures and record official scorelines.",
  },
  venues: {
    title: "Venues & Grounds",
    subtitle: "Pin turf locations on the map and maintain ground schedules.",
  },
  analytics: {
    title: "Leadership & Season Record",
    subtitle:
      "Assign Captain & Vice Captain, maintain season record totals, and zone standings.",
  },
  gallery: {
    title: "Matchday Gallery",
    subtitle: "Upload photos from device and manage public gallery items.",
  },
  requests: {
    title: "Join Inquiries",
    subtitle: "Review incoming player inquiries and follow up on WhatsApp.",
  },
  moderators: {
    title: "Zone Moderators",
    subtitle:
      "Assign and manage Zone Moderators (e.g. Mohammadpur Zone controller).",
  },
  settings: {
    title: "Command Settings",
    subtitle: "Session security, database connection overview, and club controls.",
  },
};

type NavItem = {
  id: TabId;
  label: string;
  count?: number;
  highlight?: boolean;
  Icon: React.ComponentType<{ className?: string }>;
};

type NavGroup = {
  heading: string;
  items: NavItem[];
};

function formatShortDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export default function AdminDashboard({
  session,
  players,
  fixtures,
  venues,
  team,
  photos,
  requests,
  registrations,
  moderators,
  tournaments,
  tournamentTeams,
  tournamentMatches,
  weeklyGames,
}: {
  session: AdminSession;
  players: AdminPlayer[];
  fixtures: AdminFixture[];
  venues: AdminVenue[];
  team: AdminTeam | null;
  photos: AdminPhoto[];
  requests: AdminJoinRequest[];
  registrations: AdminRegistration[];
  moderators: AdminModerator[];
  tournaments: AdminTournament[];
  tournamentTeams: AdminTournamentTeam[];
  tournamentMatches: AdminTournamentMatch[];
  weeklyGames: AdminWeeklyGame[];
}) {
  const router = useRouter();
  const profileMenuRef = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    tone: "success" | "error";
  } | null>(null);
  const [isLoggingOut, startLogoutTransition] = useTransition();

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(e.target as Node)
      ) {
        setProfileMenuOpen(false);
      }
    }
    if (profileMenuOpen) {
      window.addEventListener("mousedown", handleOutsideClick);
    }
    return () => window.removeEventListener("mousedown", handleOutsideClick);
  }, [profileMenuOpen]);

  function notify(message: string, tone: "success" | "error" = "success") {
    setToast({ message, tone });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  }

  function confirmLogout() {
    startLogoutTransition(async () => {
      await logoutAdmin();
      setLogoutDialogOpen(false);
      router.refresh();
    });
  }

  // Derived Executive Metrics
  const pendingRegistrations = useMemo(
    () => registrations.filter((r) => r.status === "pending"),
    [registrations]
  );
  const upcomingFixtures = useMemo(
    () =>
      fixtures
        .filter((f) => f.status === "upcoming")
        .sort((a, b) => a.date.localeCompare(b.date)),
    [fixtures]
  );
  const nextFixture = upcomingFixtures[0] ?? null;
  const nextWeeklyGame = useMemo(
    () =>
      weeklyGames.find((g) => g.status === "upcoming") ??
      weeklyGames[0] ??
      null,
    [weeklyGames]
  );

  const venueById = useMemo(
    () => new Map(venues.map((v) => [v.id, v])),
    [venues]
  );

  const captain = useMemo(
    () =>
      team?.captainPlayerId
        ? players.find((p) => p.id === team.captainPlayerId) ?? null
        : null,
    [team, players]
  );
  const viceCaptain = useMemo(
    () =>
      team?.viceCaptainPlayerId
        ? players.find((p) => p.id === team.viceCaptainPlayerId) ?? null
        : null,
    [team, players]
  );

  const topPerformers = useMemo(
    () =>
      [...players]
        .sort(
          (a, b) =>
            b.statsLifetime.goals +
            b.statsLifetime.assists -
            (a.statsLifetime.goals + a.statsLifetime.assists)
        )
        .slice(0, 4),
    [players]
  );

  const winPct =
    team && team.stats.matchesPlayed > 0
      ? Math.round((team.stats.wins / team.stats.matchesPlayed) * 100)
      : 0;

  const navGroups: NavGroup[] = [
    {
      heading: "Command",
      items: [
        { id: "overview", label: "Overview", Icon: LayoutDashboard },
        {
          id: "approvals",
          label: "Approvals",
          count: pendingRegistrations.length,
          highlight: pendingRegistrations.length > 0,
          Icon: UserCheck,
        },
      ],
    },
    {
      heading: "Matchday",
      items: [
        {
          id: "tournaments",
          label: "Tournaments",
          count: tournaments.length,
          Icon: Award,
        },
        {
          id: "weekly",
          label: "8v8 Weekly",
          count: weeklyGames.length,
          Icon: Calendar,
        },
        {
          id: "fixtures",
          label: "Matches",
          count: upcomingFixtures.length,
          Icon: Trophy,
        },
        { id: "venues", label: "Venues", count: venues.length, Icon: MapPin },
      ],
    },
    {
      heading: "Club",
      items: [
        { id: "players", label: "Squad", count: players.length, Icon: Users },
        { id: "analytics", label: "Leadership", Icon: BarChart3 },
        { id: "gallery", label: "Gallery", count: photos.length, Icon: ImageIcon },
        {
          id: "requests",
          label: "Inquiries",
          count: requests.length,
          highlight: requests.length > 0,
          Icon: Inbox,
        },
      ],
    },
    {
      heading: "System",
      items: [
        ...(session.role === "admin"
          ? [
              {
                id: "moderators" as const,
                label: "Moderators",
                count: moderators.length,
                Icon: ShieldCheck,
              },
            ]
          : []),
        { id: "settings", label: "Settings", Icon: Settings },
      ],
    },
  ];

  const meta = TAB_META[activeTab];

  return (
    <div
      className="min-h-screen text-brand-snow"
      style={{
        background:
          "linear-gradient(160deg, #003E99 0%, #002C70 52%, #001B4D 100%)",
      }}
    >
      <div className="flex min-h-screen">
        {/* Desktop Collapsible Sidebar */}
        <aside
          className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-brand-snow/12 bg-brand-cobalt-deep/95 backdrop-blur-xl transition-[width] duration-200 lg:flex ${
            sidebarCollapsed ? "w-[74px]" : "w-64"
          }`}
        >
          {/* Brand Header */}
          <div className="flex h-16 items-center justify-between border-b border-brand-snow/12 px-4">
            <button
              type="button"
              onClick={() => setActiveTab("overview")}
              className="flex items-center gap-2.5 overflow-hidden text-left cursor-pointer"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-brand-snow-border bg-brand-snow p-1 shadow-sm">
                <Image
                  src="/logo.png"
                  alt="11 Brothers FC"
                  width={26}
                  height={26}
                />
              </div>
              {!sidebarCollapsed && (
                <div className="truncate">
                  <p className="font-heading text-sm font-bold tracking-wider text-brand-snow">
                    11 BROTHERS
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-lime">
                    {session.role === "moderator"
                      ? `${session.zone} Mod`
                      : "Admin Console"}
                  </p>
                </div>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label={
                sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
              }
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="rounded-lg p-1.5 text-brand-snow/65 transition hover:bg-brand-cobalt hover:text-brand-lime"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Grouped Sidebar Navigation */}
          <nav
            aria-label="Admin sections"
            className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4"
          >
            {navGroups.map((group) => (
              <div key={group.heading}>
                {!sidebarCollapsed && (
                  <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-snow/45">
                    {group.heading}
                  </p>
                )}
                <div className="space-y-1">
                  {group.items.map(({ id, label, count, highlight, Icon }) => {
                    const active = activeTab === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setActiveTab(id)}
                        title={sidebarCollapsed ? label : undefined}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold transition cursor-pointer ${
                          active
                            ? "bg-brand-lime text-brand-ink shadow-[0_6px_22px_rgba(245,184,46,0.32)]"
                            : "text-brand-snow/80 hover:bg-brand-cobalt/70 hover:text-brand-snow"
                        }`}
                      >
                        <span className="flex items-center gap-3 overflow-hidden">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              active ? "text-brand-ink" : "text-brand-snow/70"
                            }`}
                          />
                          {!sidebarCollapsed && (
                            <span className="truncate">{label}</span>
                          )}
                        </span>

                        {!sidebarCollapsed && count !== undefined && (
                          <span
                            className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] font-bold ${
                              active
                                ? "bg-brand-cobalt-deep text-brand-lime"
                                : highlight
                                ? "bg-brand-lime text-brand-ink"
                                : "bg-brand-cobalt/85 text-brand-snow/85"
                            }`}
                          >
                            {count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Sidebar Footer */}
          <div className="space-y-1 border-t border-brand-snow/12 p-2.5">
            <Link
              href="/mohammadpur"
              title={sidebarCollapsed ? "View Public Site" : undefined}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-brand-snow/80 transition hover:bg-brand-cobalt/70 hover:text-brand-snow"
            >
              <ExternalLink className="h-4 w-4 shrink-0" />
              {!sidebarCollapsed && <span>View Public Site</span>}
            </Link>
            <button
              type="button"
              onClick={() => setLogoutDialogOpen(true)}
              title={sidebarCollapsed ? "Log Out" : undefined}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20 hover:text-rose-200 cursor-pointer"
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {!sidebarCollapsed && <span>Log Out</span>}
            </button>
          </div>
        </aside>

        {/* Mobile Sidebar Drawer */}
        <AnimatePresence>
          {mobileNavOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNavOpen(false)}
              className="fixed inset-0 z-50 bg-brand-cobalt-deep/80 backdrop-blur-xs lg:hidden"
            >
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ type: "spring", stiffness: 360, damping: 32 }}
                onClick={(e) => e.stopPropagation()}
                className="flex h-full w-64 flex-col border-r border-brand-snow/15 bg-brand-cobalt-deep"
              >
                <div className="flex h-16 items-center justify-between border-b border-brand-snow/15 px-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-snow p-1">
                      <Image
                        src="/logo.png"
                        alt="11 Brothers FC"
                        width={24}
                        height={24}
                      />
                    </div>
                    <span className="font-heading text-sm font-bold tracking-wider text-brand-lime">
                      ADMIN CONSOLE
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileNavOpen(false)}
                    aria-label="Close sidebar"
                    className="rounded-lg p-1.5 text-brand-snow/75 hover:bg-brand-cobalt hover:text-brand-snow"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <nav className="flex-1 space-y-4 overflow-y-auto p-3">
                  {navGroups.map((group) => (
                    <div key={group.heading}>
                      <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-snow/45">
                        {group.heading}
                      </p>
                      <div className="space-y-1">
                        {group.items.map(
                          ({ id, label, count, highlight, Icon }) => {
                            const active = activeTab === id;
                            return (
                              <button
                                key={id}
                                type="button"
                                onClick={() => {
                                  setActiveTab(id);
                                  setMobileNavOpen(false);
                                }}
                                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold transition ${
                                  active
                                    ? "bg-brand-lime text-brand-ink"
                                    : "text-brand-snow/80 hover:bg-brand-cobalt hover:text-brand-snow"
                                }`}
                              >
                                <span className="flex items-center gap-3">
                                  <Icon className="h-4 w-4" />
                                  <span>{label}</span>
                                </span>
                                {count !== undefined && (
                                  <span
                                    className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-bold ${
                                      active
                                        ? "bg-brand-cobalt-deep text-brand-lime"
                                        : highlight
                                        ? "bg-brand-lime text-brand-ink"
                                        : "bg-brand-cobalt text-brand-snow"
                                    }`}
                                  >
                                    {count}
                                  </span>
                                )}
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>
                  ))}
                </nav>

                <div className="space-y-1 border-t border-brand-snow/15 p-3">
                  <Link
                    href="/mohammadpur"
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-brand-snow/80 hover:bg-brand-cobalt hover:text-brand-snow"
                  >
                    <ExternalLink className="h-4 w-4" />
                    View Public Site
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileNavOpen(false);
                      setLogoutDialogOpen(true);
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/15"
                  >
                    <LogOut className="h-4 w-4" />
                    Log Out
                  </button>
                </div>
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Sleek Top Command Header */}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-brand-snow/12 bg-brand-cobalt-deep/85 px-4 backdrop-blur-xl sm:px-7">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open menu"
                className="rounded-lg border border-brand-snow/20 bg-brand-cobalt p-2 text-brand-snow hover:border-brand-lime lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-heading text-lg font-bold uppercase tracking-wide text-brand-snow sm:text-xl">
                    {meta.title}
                  </h1>
                  {activeTab !== "overview" && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("overview")}
                      className="hidden rounded-full border border-brand-snow/20 bg-brand-cobalt/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-snow/80 transition hover:border-brand-lime hover:text-brand-lime sm:inline-flex cursor-pointer"
                    >
                      Overview
                    </button>
                  )}
                </div>
                <p className="hidden text-xs text-brand-snow/70 sm:block">
                  {meta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-full border border-brand-lime/55 bg-brand-cobalt-deep px-3 py-1 text-[11px] font-bold text-brand-lime md:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-lime" />
                {session.zone ? `${session.zone} Zone` : "All Zones"} &middot;
                Live
              </div>

              {/* Profile Dropdown */}
              <div ref={profileMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((v) => !v)}
                  aria-haspopup="menu"
                  aria-expanded={profileMenuOpen}
                  className="inline-flex items-center gap-2 rounded-xl border border-brand-snow-border bg-brand-snow px-3 py-1.5 text-xs font-bold text-brand-ink shadow-sm transition hover:border-brand-lime cursor-pointer"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-brand-cobalt-deep font-heading text-xs font-bold text-brand-lime">
                    {session.role === "moderator" ? "MD" : "AD"}
                  </span>
                  <span className="hidden sm:inline">{session.name}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-brand-ink-muted" />
                </button>

                <AnimatePresence>
                  {profileMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.97 }}
                      transition={{ duration: 0.14 }}
                      role="menu"
                      className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border-2 border-brand-cobalt bg-brand-snow p-1.5 text-brand-ink shadow-2xl"
                    >
                      <div className="border-b border-brand-snow-border px-3 py-2.5">
                        <p className="text-xs font-bold text-brand-ink">
                          {session.name}
                        </p>
                        <p className="text-[11px] text-brand-ink-muted">
                          {session.role === "moderator"
                            ? `${session.zone} Zone Moderator`
                            : "11 Brothers FC · Super Admin"}
                        </p>
                      </div>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setActiveTab("settings");
                          setProfileMenuOpen(false);
                        }}
                        className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-brand-ink transition hover:bg-brand-snow-soft"
                      >
                        <Settings className="h-3.5 w-3.5 text-brand-cobalt" />
                        Settings
                      </button>
                      <Link
                        href="/mohammadpur"
                        role="menuitem"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-brand-ink transition hover:bg-brand-snow-soft"
                      >
                        <ExternalLink className="h-3.5 w-3.5 text-brand-cobalt" />
                        Open Public Site
                      </Link>
                      <div className="my-1 h-px bg-brand-snow-border" />
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          setLogoutDialogOpen(true);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-500/10"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Log Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </header>

          {/* Main Content Area */}
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-7">
            {/* Toast Notification */}
            <AnimatePresence>
              {toast && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className={`mb-5 flex items-center gap-2 rounded-xl border-2 px-4 py-2.5 text-xs font-bold shadow-lg ${
                    toast.tone === "error"
                      ? "border-rose-400 bg-rose-600 text-white"
                      : "border-brand-lime bg-brand-lime text-brand-ink"
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{toast.message}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* OVERVIEW TAB — Important Info First */}
            {activeTab === "overview" && (
              <div className="space-y-6">
                {/* 1. Urgent Action Alert (Only appears when items need admin action) */}
                {(pendingRegistrations.length > 0 || requests.length > 0) && (
                  <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border-2 border-brand-lime bg-brand-cobalt-deep/90 p-5 shadow-xl sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-lime text-brand-ink">
                        <AlertCircle className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="font-heading text-base font-bold uppercase tracking-wide text-brand-lime">
                          Action Required
                        </p>
                        <p className="mt-0.5 text-xs text-brand-snow/85">
                          {pendingRegistrations.length > 0 && (
                            <>
                              <strong className="text-brand-snow">
                                {pendingRegistrations.length} player
                                registration
                                {pendingRegistrations.length > 1 ? "s" : ""}
                              </strong>{" "}
                              waiting for bKash verification
                            </>
                          )}
                          {pendingRegistrations.length > 0 &&
                            requests.length > 0 &&
                            " · "}
                          {requests.length > 0 && (
                            <>
                              <strong className="text-brand-snow">
                                {requests.length} join inquir
                                {requests.length > 1 ? "ies" : "y"}
                              </strong>{" "}
                              in inbox
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {pendingRegistrations.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setActiveTab("approvals")}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-brand-lime px-4 py-2 text-xs font-bold uppercase tracking-wider text-brand-ink shadow transition hover:bg-brand-lime-bright cursor-pointer"
                        >
                          Verify bKash ({pendingRegistrations.length})
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {requests.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setActiveTab("requests")}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-brand-snow/25 bg-brand-snow/10 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-brand-snow transition hover:border-brand-lime hover:text-brand-lime cursor-pointer"
                        >
                          Inquiries ({requests.length})
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* 2. Top 4 Executive KPI Cards (Clickable & High Contrast) */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <ExecutiveKpiCard
                    label="bKash Approvals"
                    value={pendingRegistrations.length}
                    detail={
                      pendingRegistrations.length > 0
                        ? "Pending payment check"
                        : "All registrations verified"
                    }
                    icon={<UserCheck className="h-5 w-5" />}
                    highlight={pendingRegistrations.length > 0}
                    onClick={() => setActiveTab("approvals")}
                  />
                  <ExecutiveKpiCard
                    label="Registered Squad"
                    value={players.length}
                    detail={`Win rate ${winPct}% · ${team?.stats.matchesPlayed ?? 0} matches`}
                    icon={<Users className="h-5 w-5" />}
                    onClick={() => setActiveTab("players")}
                  />
                  <ExecutiveKpiCard
                    label="Tournaments & 8v8"
                    value={`${tournaments.length} / ${weeklyGames.length}`}
                    detail={`${tournaments.length} cups · ${weeklyGames.length} weekly 8v8s`}
                    icon={<Award className="h-5 w-5" />}
                    onClick={() => setActiveTab("tournaments")}
                  />
                  <ExecutiveKpiCard
                    label="Upcoming Matches"
                    value={upcomingFixtures.length}
                    detail={
                      nextFixture
                        ? `Next: ${formatShortDate(nextFixture.date)}`
                        : "No upcoming match"
                    }
                    icon={<Trophy className="h-5 w-5" />}
                    onClick={() => setActiveTab("fixtures")}
                  />
                </div>

                {/* 3. Main Priority Info Bento Grid */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Left 7 Columns: Matchday Pulse + Pending bKash Queue */}
                  <div className="space-y-6 lg:col-span-7">
                    {/* Next Matchday + Weekly 8v8 Card */}
                    <div className="snow-panel overflow-hidden rounded-2xl">
                      <div className="flex items-center justify-between border-b border-brand-snow-border bg-brand-cobalt-deep px-5 py-3.5 text-brand-snow">
                        <span className="flex items-center gap-2 font-heading text-sm font-bold uppercase tracking-wider">
                          <Calendar className="h-4 w-4 text-brand-lime" />
                          Upcoming Matchday &amp; 8v8
                        </span>
                        <span className="text-[11px] text-brand-snow/65">
                          {team?.zone ?? "Mohammadpur"} Zone
                        </span>
                      </div>

                      <div className="grid grid-cols-1 divide-y divide-brand-snow-border bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                        {/* Next Club Fixture */}
                        <div className="flex flex-col justify-between p-5">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-brand-cobalt">
                              Next Official Fixture
                            </p>
                            {nextFixture ? (
                              <>
                                <h3 className="mt-1.5 font-heading text-xl font-bold text-brand-ink">
                                  vs {nextFixture.opponentName}
                                </h3>
                                <p className="mt-1 text-xs text-brand-ink-muted">
                                  {formatShortDate(nextFixture.date)} &middot;{" "}
                                  {nextFixture.time}
                                </p>
                                {nextFixture.venueId &&
                                  venueById.get(nextFixture.venueId) && (
                                    <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-brand-cobalt">
                                      <MapPin className="h-3 w-3" />
                                      {venueById.get(nextFixture.venueId)?.name}
                                    </p>
                                  )}
                              </>
                            ) : (
                              <p className="mt-2 text-xs text-brand-ink-muted">
                                No upcoming fixture scheduled.
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveTab("fixtures")}
                            className="mt-4 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-brand-cobalt hover:underline cursor-pointer"
                          >
                            Manage Fixtures
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {/* Latest / Upcoming Weekly 8v8 */}
                        <div className="flex flex-col justify-between p-5">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-brand-cobalt">
                              Weekly 8 vs 8 Draft
                            </p>
                            {nextWeeklyGame ? (
                              <>
                                <h3 className="mt-1.5 font-heading text-xl font-bold text-brand-ink">
                                  {nextWeeklyGame.title}
                                </h3>
                                <p className="mt-1 text-xs text-brand-ink-muted">
                                  {formatShortDate(nextWeeklyGame.matchDate)}{" "}
                                  &middot; {nextWeeklyGame.matchTime}
                                </p>
                                <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-bold">
                                  <span className="rounded bg-brand-cobalt px-2 py-0.5 text-brand-snow">
                                    {nextWeeklyGame.teamAName}:{" "}
                                    {nextWeeklyGame.teamAPlayerIds.length}/8
                                  </span>
                                  <span className="rounded bg-brand-lime px-2 py-0.5 text-brand-ink">
                                    {nextWeeklyGame.teamBName}:{" "}
                                    {nextWeeklyGame.teamBPlayerIds.length}/8
                                  </span>
                                </div>
                              </>
                            ) : (
                              <p className="mt-2 text-xs text-brand-ink-muted">
                                No weekly 8v8 drafted yet.
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveTab("weekly")}
                            className="mt-4 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-brand-cobalt hover:underline cursor-pointer"
                          >
                            Draft Weekly 8v8
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Recent Pending bKash Registrations Preview */}
                    <div className="snow-panel overflow-hidden rounded-2xl">
                      <div className="flex items-center justify-between border-b border-brand-snow-border bg-brand-cobalt-deep px-5 py-3.5 text-brand-snow">
                        <span className="flex items-center gap-2 font-heading text-sm font-bold uppercase tracking-wider">
                          <CreditCard className="h-4 w-4 text-brand-lime" />
                          Pending bKash Verifications (
                          {pendingRegistrations.length})
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveTab("approvals")}
                          className="text-xs font-bold text-brand-lime hover:underline cursor-pointer"
                        >
                          Open All →
                        </button>
                      </div>

                      {pendingRegistrations.length === 0 ? (
                        <div className="flex items-center justify-between bg-white px-5 py-6">
                          <div>
                            <p className="text-sm font-bold text-brand-ink">
                              All caught up!
                            </p>
                            <p className="text-xs text-brand-ink-muted">
                              No pending player registrations awaiting bKash
                              approval right now.
                            </p>
                          </div>
                          <CheckCircle2 className="h-6 w-6 text-brand-cobalt" />
                        </div>
                      ) : (
                        <div className="divide-y divide-brand-snow-border bg-white">
                          {pendingRegistrations.slice(0, 3).map((reg) => (
                            <div
                              key={reg.id}
                              className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                            >
                              <div className="flex items-center gap-3">
                                <PlayerAvatar
                                  photo={reg.photo}
                                  fullName={reg.fullName}
                                  jerseyNumber={reg.jerseyNumber}
                                  size="sm"
                                />
                                <div>
                                  <p className="text-sm font-bold text-brand-ink">
                                    {reg.fullName}
                                  </p>
                                  <p className="text-[11px] text-brand-ink-muted">
                                    {reg.zone} &middot;{" "}
                                    {reg.positionsShort.join(", ")} &middot;{" "}
                                    {reg.phone}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2.5">
                                <span className="rounded-lg bg-brand-cobalt-deep px-2.5 py-1 font-mono text-xs font-bold text-brand-lime">
                                  {reg.bkashReference}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setActiveTab("approvals")}
                                  className="rounded-lg bg-brand-lime px-3 py-1 text-xs font-bold text-brand-ink hover:bg-brand-lime-bright cursor-pointer"
                                >
                                  Review
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right 5 Columns: Zone Leadership + Top Performers + Quick Actions */}
                  <div className="space-y-6 lg:col-span-5">
                    {/* Zone Leadership Card */}
                    <div className="snow-panel overflow-hidden rounded-2xl">
                      <div className="flex items-center justify-between border-b border-brand-snow-border bg-brand-cobalt-deep px-5 py-3.5 text-brand-snow">
                        <span className="flex items-center gap-2 font-heading text-sm font-bold uppercase tracking-wider">
                          <Crown className="h-4 w-4 text-brand-lime" />
                          {team?.zone ?? "Mohammadpur"} Leadership
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveTab("analytics")}
                          className="text-xs font-bold text-brand-lime hover:underline cursor-pointer"
                        >
                          Assign →
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-3 bg-white p-4 sm:grid-cols-2 lg:grid-cols-1">
                        <div className="flex items-center justify-between rounded-xl border border-brand-snow-border bg-brand-snow-soft p-3">
                          {captain ? (
                            <div className="flex items-center gap-3">
                              <PlayerAvatar
                                photo={captain.photo}
                                fullName={captain.fullName}
                                jerseyNumber={captain.jerseyNumber}
                                size="sm"
                              />
                              <div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-brand-cobalt">
                                  Captain
                                </p>
                                <p className="text-sm font-bold text-brand-ink">
                                  {captain.fullName}
                                </p>
                              </div>
                            </div>
                          ) : (
                            <div>
                              <p className="text-[10px] font-bold uppercase tracking-wider text-brand-ink-muted">
                                Captain
                              </p>
                              <p className="text-xs text-brand-ink-muted">
                                Not assigned yet
                              </p>
                            </div>
                          )}
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-lime font-heading text-sm font-bold text-brand-ink">
                            C
                          </span>
                        </div>

                        <div className="flex items-center justify-between rounded-xl border border-brand-snow-border bg-brand-snow-soft p-3">
                          {viceCaptain ? (
                            <div className="flex items-center gap-3">
                              <PlayerAvatar
                                photo={viceCaptain.photo}
                                fullName={viceCaptain.fullName}
                                jerseyNumber={viceCaptain.jerseyNumber}
                                size="sm"
                              />
                              <div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-brand-cobalt">
                                  Vice Captain
                                </p>
                                <p className="text-sm font-bold text-brand-ink">
                                  {viceCaptain.fullName}
                                </p>
                              </div>
                            </div>
                          ) : (
                            <div>
                              <p className="text-[10px] font-bold uppercase tracking-wider text-brand-ink-muted">
                                Vice Captain
                              </p>
                              <p className="text-xs text-brand-ink-muted">
                                Not assigned yet
                              </p>
                            </div>
                          )}
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-cobalt-deep font-heading text-xs font-bold text-brand-lime">
                            VC
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Top Squad Performers */}
                    <div className="snow-panel overflow-hidden rounded-2xl">
                      <div className="flex items-center justify-between border-b border-brand-snow-border bg-brand-cobalt-deep px-5 py-3.5 text-brand-snow">
                        <span className="flex items-center gap-2 font-heading text-sm font-bold uppercase tracking-wider">
                          <Sparkles className="h-4 w-4 text-brand-lime" />
                          Top Impact Players
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveTab("players")}
                          className="text-xs font-bold text-brand-lime hover:underline cursor-pointer"
                        >
                          Full Squad →
                        </button>
                      </div>
                      <div className="divide-y divide-brand-snow-border bg-white">
                        {topPerformers.map((p, idx) => (
                          <div
                            key={p.id}
                            className="flex items-center justify-between px-4 py-2.5"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="w-4 font-heading text-xs font-bold text-brand-ink-muted">
                                {idx + 1}
                              </span>
                              <PlayerAvatar
                                photo={p.photo}
                                fullName={p.fullName}
                                jerseyNumber={p.jerseyNumber}
                                size="sm"
                              />
                              <div className="min-w-0">
                                <p className="truncate text-xs font-bold text-brand-ink">
                                  {p.fullName}
                                </p>
                                <p className="text-[10px] text-brand-ink-muted">
                                  #{p.jerseyNumber} &middot; {p.positionShort}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 text-[11px] font-bold">
                              <span className="rounded bg-brand-lime px-1.5 py-0.5 text-brand-ink">
                                {p.statsLifetime.goals}G
                              </span>
                              <span className="rounded bg-brand-cobalt/12 px-1.5 py-0.5 text-brand-cobalt">
                                {p.statsLifetime.assists}A
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Quick Launch Actions */}
                    <div className="grid grid-cols-2 gap-3">
                      <QuickActionTile
                        label="Manage Squad"
                        sub={`${players.length} players`}
                        icon={<Users className="h-4 w-4" />}
                        onClick={() => setActiveTab("players")}
                      />
                      <QuickActionTile
                        label="Tournaments"
                        sub={`${tournaments.length} active`}
                        icon={<Award className="h-4 w-4" />}
                        onClick={() => setActiveTab("tournaments")}
                      />
                      <QuickActionTile
                        label="Weekly 8v8"
                        sub="Draft 8 vs 8"
                        icon={<Calendar className="h-4 w-4" />}
                        onClick={() => setActiveTab("weekly")}
                      />
                      <QuickActionTile
                        label="Gallery Upload"
                        sub={`${photos.length} photos`}
                        icon={<ImageIcon className="h-4 w-4" />}
                        onClick={() => setActiveTab("gallery")}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* INNER MODULE TABS (Clean, Distraction-Free Full Workspace) */}
            {activeTab === "players" && (
              <PlayersManager players={players} onNotify={notify} />
            )}
            {activeTab === "approvals" && (
              <RegistrationsManager
                registrations={registrations}
                onNotify={notify}
              />
            )}
            {activeTab === "tournaments" && (
              <TournamentsManager
                tournaments={tournaments}
                teams={tournamentTeams}
                matches={tournamentMatches}
                players={players.map((p) => ({
                  id: p.id,
                  fullName: p.fullName,
                  jerseyNumber: p.jerseyNumber,
                  positionShort: p.positionShort,
                  zone: p.zone,
                }))}
                venues={venues.map((v) => ({ id: v.id, name: v.name }))}
                defaultZone={session.zone ?? "Mohammadpur"}
                onNotify={notify}
              />
            )}
            {activeTab === "weekly" && (
              <WeeklyGamesManager
                games={weeklyGames}
                players={players.map((p) => ({
                  id: p.id,
                  fullName: p.fullName,
                  jerseyNumber: p.jerseyNumber,
                  positionShort: p.positionShort,
                  zone: p.zone,
                }))}
                venues={venues.map((v) => ({ id: v.id, name: v.name }))}
                defaultZone={session.zone ?? "Mohammadpur"}
                onNotify={notify}
              />
            )}
            {activeTab === "fixtures" && (
              <FixturesManager
                fixtures={fixtures}
                venues={venues.map((v) => ({ id: v.id, name: v.name }))}
                onNotify={notify}
              />
            )}
            {activeTab === "venues" && (
              <VenuesManager venues={venues} onNotify={notify} />
            )}
            {activeTab === "analytics" && (
              <TeamStatsManager
                team={team}
                venues={venues.map((v) => ({ id: v.id, name: v.name }))}
                players={players.map((p) => ({
                  id: p.id,
                  fullName: p.fullName,
                  jerseyNumber: p.jerseyNumber,
                  positionShort: p.positionShort,
                }))}
                onNotify={notify}
              />
            )}
            {activeTab === "gallery" && (
              <GalleryManager
                photos={photos}
                venues={venues.map((v) => ({ id: v.id, name: v.name }))}
                onNotify={notify}
              />
            )}
            {activeTab === "requests" && (
              <JoinRequestsManager requests={requests} onNotify={notify} />
            )}
            {activeTab === "moderators" && session.role === "admin" && (
              <ModeratorsManager moderators={moderators} onNotify={notify} />
            )}
            {activeTab === "settings" && (
              <SettingsPanel
                counts={{
                  players: players.length,
                  fixtures: fixtures.length,
                  venues: venues.length,
                  photos: photos.length,
                  requests: requests.length,
                }}
                onRequestLogout={() => setLogoutDialogOpen(true)}
              />
            )}
          </main>
        </div>
      </div>

      {/* Accessible Logout Confirmation Dialog */}
      <LogoutConfirmDialog
        open={logoutDialogOpen}
        loading={isLoggingOut}
        onClose={() => setLogoutDialogOpen(false)}
        onConfirm={confirmLogout}
      />
    </div>
  );
}

function ExecutiveKpiCard({
  label,
  value,
  detail,
  icon,
  highlight,
  onClick,
}: {
  label: string;
  value: string | number;
  detail: string;
  icon: React.ReactNode;
  highlight?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex flex-col justify-between rounded-2xl border p-5 text-left shadow-lg transition hover:-translate-y-0.5 cursor-pointer ${
        highlight
          ? "border-brand-lime bg-brand-lime text-brand-ink"
          : "border-brand-snow-border bg-brand-snow text-brand-ink hover:border-brand-lime"
      }`}
    >
      <div className="flex w-full items-center justify-between">
        <p
          className={`text-[11px] font-bold uppercase tracking-wider ${
            highlight ? "text-brand-cobalt-deep" : "text-brand-ink-muted"
          }`}
        >
          {label}
        </p>
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-xl ${
            highlight
              ? "bg-brand-cobalt-deep text-brand-lime"
              : "bg-brand-snow-soft text-brand-cobalt transition group-hover:bg-brand-cobalt group-hover:text-brand-snow"
          }`}
        >
          {icon}
        </span>
      </div>
      <p
        className={`mt-3 font-heading text-3xl font-bold leading-none ${
          highlight ? "text-brand-ink" : "text-brand-cobalt"
        }`}
      >
        {value}
      </p>
      <p
        className={`mt-2 text-xs ${
          highlight
            ? "font-semibold text-brand-cobalt-deep/85"
            : "text-brand-ink-muted"
        }`}
      >
        {detail}
      </p>
    </button>
  );
}

function QuickActionTile({
  label,
  sub,
  icon,
  onClick,
}: {
  label: string;
  sub: string;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex items-center gap-3 rounded-xl border border-brand-snow/20 bg-brand-cobalt-deep/80 p-3.5 text-left text-brand-snow shadow transition hover:border-brand-lime hover:bg-brand-cobalt-deep cursor-pointer"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-lime text-brand-ink">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="truncate font-heading text-sm font-bold uppercase tracking-wide text-brand-snow group-hover:text-brand-lime">
          {label}
        </p>
        <p className="truncate text-[11px] text-brand-snow/65">{sub}</p>
      </div>
    </button>
  );
}

function SettingsPanel({
  counts,
  onRequestLogout,
}: {
  counts: {
    players: number;
    fixtures: number;
    venues: number;
    photos: number;
    requests: number;
  };
  onRequestLogout: () => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <div className="snow-panel rounded-2xl p-6">
        <div className="flex items-center gap-2.5 text-brand-cobalt">
          <Database className="h-4 w-4" />
          <h2 className="font-heading text-lg font-bold uppercase tracking-wide text-brand-ink">
            PostgreSQL Connection
          </h2>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-brand-ink-muted">
          Connected live to local PostgreSQL via Drizzle ORM. All edits in this
          dashboard revalidate the public site immediately.
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-lg border border-brand-snow-border bg-brand-snow-soft p-3">
            <dt className="text-brand-ink-muted">Players Table</dt>
            <dd className="mt-0.5 font-mono font-bold text-brand-cobalt">
              {counts.players} rows
            </dd>
          </div>
          <div className="rounded-lg border border-brand-snow-border bg-brand-snow-soft p-3">
            <dt className="text-brand-ink-muted">Fixtures Table</dt>
            <dd className="mt-0.5 font-mono font-bold text-brand-cobalt">
              {counts.fixtures} rows
            </dd>
          </div>
          <div className="rounded-lg border border-brand-snow-border bg-brand-snow-soft p-3">
            <dt className="text-brand-ink-muted">Venues Table</dt>
            <dd className="mt-0.5 font-mono font-bold text-brand-cobalt">
              {counts.venues} rows
            </dd>
          </div>
          <div className="rounded-lg border border-brand-snow-border bg-brand-snow-soft p-3">
            <dt className="text-brand-ink-muted">Inquiries / Gallery</dt>
            <dd className="mt-0.5 font-mono font-bold text-brand-cobalt">
              {counts.requests} / {counts.photos} rows
            </dd>
          </div>
        </dl>
      </div>

      <div className="snow-panel rounded-2xl p-6">
        <div className="flex items-center gap-2.5 text-brand-cobalt">
          <Shield className="h-4 w-4" />
          <h2 className="font-heading text-lg font-bold uppercase tracking-wide text-brand-ink">
            Security &amp; Session
          </h2>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-brand-ink-muted">
          Admin authentication uses an HMAC-SHA256 signed{" "}
          <code className="rounded bg-brand-snow-soft px-1 py-0.5 font-semibold text-brand-cobalt">
            HttpOnly
          </code>{" "}
          cookie. Update{" "}
          <code className="rounded bg-brand-snow-soft px-1 py-0.5 font-semibold text-brand-cobalt">
            ADMIN_PASSWORD
          </code>{" "}
          and{" "}
          <code className="rounded bg-brand-snow-soft px-1 py-0.5 font-semibold text-brand-cobalt">
            ADMIN_SESSION_SECRET
          </code>{" "}
          in{" "}
          <code className="rounded bg-brand-snow-soft px-1 py-0.5 font-semibold text-brand-cobalt">
            .env.local
          </code>{" "}
          before deploying to production.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-brand-snow-border pt-4">
          <Link
            href="/mohammadpur"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-cobalt px-3.5 text-xs font-semibold text-brand-snow transition hover:bg-brand-cobalt-bright"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Public Site
          </Link>
          <button
            type="button"
            onClick={onRequestLogout}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3.5 text-xs font-bold text-rose-600 transition hover:bg-rose-500/20 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out of Admin Panel
          </button>
        </div>
      </div>
    </div>
  );
}

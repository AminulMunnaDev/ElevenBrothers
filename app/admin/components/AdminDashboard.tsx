"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  BarChart3,
  CheckCircle2,
  ChevronDown,
  Database,
  ExternalLink,
  Image as ImageIcon,
  Inbox,
  LogOut,
  MapPin,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Shield,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { logoutAdmin } from "../actions";
import LogoutConfirmDialog from "./LogoutConfirmDialog";
import PlayersManager, { type AdminPlayer } from "./PlayersManager";
import FixturesManager, { type AdminFixture } from "./FixturesManager";
import VenuesManager, { type AdminVenue } from "./VenuesManager";
import {
  GalleryManager,
  JoinRequestsManager,
  TeamStatsManager,
  type AdminJoinRequest,
  type AdminPhoto,
  type AdminTeam,
} from "./TeamGalleryRequestsManager";

type TabId =
  | "players"
  | "fixtures"
  | "venues"
  | "analytics"
  | "gallery"
  | "requests"
  | "settings";

const TAB_META: Record<TabId, { title: string; subtitle: string }> = {
  players: {
    title: "Squad Management",
    subtitle: "Register players, upload portraits, contacts, and match stats.",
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
    title: "Club Analytics & Record",
    subtitle: "Maintain season record totals and head-to-head zone standings.",
  },
  gallery: {
    title: "Matchday Gallery",
    subtitle: "Curate photos and captions shown in the public gallery.",
  },
  requests: {
    title: "Join Inquiries",
    subtitle: "Review incoming player applications and follow up on WhatsApp.",
  },
  settings: {
    title: "Command Settings",
    subtitle: "Session security, database connection overview, and club controls.",
  },
};

export default function AdminDashboard({
  players,
  fixtures,
  venues,
  team,
  photos,
  requests,
}: {
  players: AdminPlayer[];
  fixtures: AdminFixture[];
  venues: AdminVenue[];
  team: AdminTeam | null;
  photos: AdminPhoto[];
  requests: AdminJoinRequest[];
}) {
  const router = useRouter();
  const profileMenuRef = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState<TabId>("players");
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

  const upcomingCount = fixtures.filter((f) => f.status === "upcoming").length;
  const completedCount = fixtures.length - upcomingCount;
  const winPct =
    team && team.stats.matchesPlayed > 0
      ? Math.round((team.stats.wins / team.stats.matchesPlayed) * 100)
      : 0;

  const navItems: Array<{
    id: TabId;
    label: string;
    count?: number;
    accent?: "amber" | "emerald";
    Icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "players", label: "Squad", count: players.length, Icon: Users },
    { id: "fixtures", label: "Matches", count: fixtures.length, Icon: Trophy },
    { id: "venues", label: "Venues", count: venues.length, Icon: MapPin },
    { id: "analytics", label: "Analytics", Icon: BarChart3 },
    { id: "gallery", label: "Gallery", count: photos.length, Icon: ImageIcon },
    {
      id: "requests",
      label: "Inquiries",
      count: requests.length,
      accent: requests.length > 0 ? "amber" : undefined,
      Icon: Inbox,
    },
    { id: "settings", label: "Settings", Icon: Settings },
  ];

  const meta = TAB_META[activeTab];

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100">
      <div className="flex min-h-screen">
        {/* Desktop Collapsible Sidebar */}
        <aside
          className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-slate-800/90 bg-[#0D121C] transition-[width] duration-200 lg:flex ${
            sidebarCollapsed ? "w-[74px]" : "w-64"
          }`}
        >
          {/* Sidebar Brand Header */}
          <div className="flex h-16 items-center justify-between border-b border-slate-800/90 px-4">
            <Link
              href="/admin"
              className="flex items-center gap-2.5 overflow-hidden"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-700/80 bg-[#141B29] p-1">
                <Image
                  src="/logo.png"
                  alt="11 Brothers FC"
                  width={26}
                  height={26}
                />
              </div>
              {!sidebarCollapsed && (
                <div className="truncate">
                  <p className="font-heading text-sm font-bold tracking-wider text-slate-100">
                    11 BROTHERS
                  </p>
                  <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-emerald-400">
                    War Room
                  </p>
                </div>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              aria-label={
                sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
              }
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-slate-100"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Sidebar Nav Items */}
          <nav
            aria-label="Admin sections"
            className="flex-1 space-y-1 overflow-y-auto px-2.5 py-4"
          >
            {navItems.map(({ id, label, count, accent, Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  title={sidebarCollapsed ? label : undefined}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? "border border-emerald-500/30 bg-emerald-500/12 text-emerald-300"
                      : "border border-transparent text-slate-400 hover:bg-slate-800/70 hover:text-slate-100"
                  }`}
                >
                  <span className="flex items-center gap-3 overflow-hidden">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? "text-emerald-400" : "text-slate-400"
                      }`}
                    />
                    {!sidebarCollapsed && (
                      <span className="truncate">{label}</span>
                    )}
                  </span>

                  {!sidebarCollapsed && count !== undefined && (
                    <span
                      className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] font-semibold ${
                        accent === "amber"
                          ? "bg-amber-500/20 text-amber-300"
                          : active
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-slate-800 text-slate-400"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Sidebar Footer — Public link + Logout */}
          <div className="space-y-1 border-t border-slate-800/90 p-2.5">
            <Link
              href="/"
              title={sidebarCollapsed ? "View Public Site" : undefined}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-slate-800/70 hover:text-slate-100"
            >
              <ExternalLink className="h-4 w-4 shrink-0" />
              {!sidebarCollapsed && <span>View Public Site</span>}
            </Link>
            <button
              type="button"
              onClick={() => setLogoutDialogOpen(true)}
              title={sidebarCollapsed ? "Log Out" : undefined}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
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
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs lg:hidden"
            >
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ type: "spring", stiffness: 360, damping: 32 }}
                onClick={(e) => e.stopPropagation()}
                className="flex h-full w-64 flex-col border-r border-slate-800 bg-[#0D121C]"
              >
                <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
                  <div className="flex items-center gap-2.5">
                    <Image
                      src="/logo.png"
                      alt="11 Brothers FC"
                      width={28}
                      height={28}
                    />
                    <span className="font-heading text-sm font-bold tracking-wider text-slate-100">
                      WAR ROOM
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileNavOpen(false)}
                    aria-label="Close sidebar"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <nav className="flex-1 space-y-1 p-3">
                  {navItems.map(({ id, label, count, accent, Icon }) => {
                    const active = activeTab === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setActiveTab(id);
                          setMobileNavOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                          active
                            ? "border border-emerald-500/30 bg-emerald-500/12 text-emerald-300"
                            : "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Icon className="h-4 w-4" />
                          <span>{label}</span>
                        </span>
                        {count !== undefined && (
                          <span
                            className={`rounded px-1.5 py-0.5 font-mono text-[11px] ${
                              accent === "amber"
                                ? "bg-amber-500/20 text-amber-300"
                                : "bg-slate-800 text-slate-300"
                            }`}
                          >
                            {count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>

                <div className="space-y-1 border-t border-slate-800 p-3">
                  <Link
                    href="/"
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-white"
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
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/10"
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
          {/* Top Command Bar */}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-800/90 bg-[#0B0F17]/95 px-4 backdrop-blur-md sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                aria-label="Open menu"
                className="rounded-lg border border-slate-800 bg-[#111622] p-2 text-slate-300 hover:border-slate-700 lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <h1 className="font-heading text-lg font-bold uppercase tracking-wide text-slate-50 sm:text-xl">
                  {meta.title}
                </h1>
                <p className="hidden text-xs text-slate-400 sm:block">
                  {meta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Live DB Status Indicator */}
              <div className="hidden items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-300 md:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                LIVE &middot; PostgreSQL
              </div>

              {/* Top Profile Menu */}
              <div ref={profileMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((v) => !v)}
                  aria-haspopup="menu"
                  aria-expanded={profileMenuOpen}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-[#111622] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-700"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-500/15 font-heading text-xs font-bold text-emerald-300">
                    AD
                  </span>
                  <span className="hidden sm:inline">Club Admin</span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </button>

                <AnimatePresence>
                  {profileMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.97 }}
                      transition={{ duration: 0.14 }}
                      role="menu"
                      className="absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border border-slate-800 bg-[#111622] p-1.5 shadow-2xl"
                    >
                      <div className="border-b border-slate-800 px-3 py-2">
                        <p className="text-xs font-semibold text-slate-100">
                          Club Administrator
                        </p>
                        <p className="text-[11px] text-slate-400">
                          11 Brothers FC &middot; War Room
                        </p>
                      </div>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setActiveTab("settings");
                          setProfileMenuOpen(false);
                        }}
                        className="mt-1 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-slate-300 transition hover:bg-slate-800 hover:text-white"
                      >
                        <Settings className="h-3.5 w-3.5" />
                        Settings
                      </button>
                      <Link
                        href="/"
                        role="menuitem"
                        onClick={() => setProfileMenuOpen(false)}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs text-slate-300 transition hover:bg-slate-800 hover:text-white"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Open Public Site
                      </Link>
                      <div className="my-1 h-px bg-slate-800" />
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          setLogoutDialogOpen(true);
                        }}
                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-red-400 transition hover:bg-red-500/10 hover:text-red-300"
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
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
            {/* High-Contrast Compact KPI Strip */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <WarRoomStat
                label="Squad Size"
                value={players.length}
                sub="Active roster"
                tone="emerald"
              />
              <WarRoomStat
                label="Upcoming"
                value={upcomingCount}
                sub="Scheduled"
                tone="amber"
              />
              <WarRoomStat
                label="Completed"
                value={completedCount}
                sub={`Win rate ${winPct}%`}
              />
              <WarRoomStat
                label="Venues"
                value={venues.length}
                sub="Mapped grounds"
                tone="emerald"
              />
              <WarRoomStat
                label="Gallery"
                value={photos.length}
                sub="Matchday shots"
              />
              <WarRoomStat
                label="Inquiries"
                value={requests.length}
                sub={requests.length > 0 ? "Needs review" : "All clear"}
                tone={requests.length > 0 ? "amber" : undefined}
              />
            </div>

            {/* Toast Notification */}
            <AnimatePresence>
              {toast && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className={`mt-5 flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium ${
                    toast.tone === "error"
                      ? "border-red-500/35 bg-red-500/10 text-red-300"
                      : "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{toast.message}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Active Module */}
            <div className="mt-6">
              {activeTab === "players" && (
                <PlayersManager players={players} onNotify={notify} />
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
            </div>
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

function WarRoomStat({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: number;
  sub: string;
  tone?: "emerald" | "amber";
}) {
  return (
    <div className="rounded-xl border border-slate-800/90 bg-[#111622] px-4 py-3.5">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
          {label}
        </p>
        {tone && (
          <span
            className={`h-2 w-2 rounded-full ${
              tone === "emerald" ? "bg-emerald-400" : "bg-amber-400"
            }`}
          />
        )}
      </div>
      <p className="mt-1 font-heading text-2xl font-bold text-slate-50">
        {value}
      </p>
      <p className="mt-0.5 text-[11px] text-slate-500">{sub}</p>
    </div>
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
      <div className="rounded-xl border border-slate-800/90 bg-[#111622] p-6">
        <div className="flex items-center gap-2.5 text-emerald-400">
          <Database className="h-4 w-4" />
          <h2 className="font-heading text-lg font-bold uppercase tracking-wide text-slate-100">
            PostgreSQL Connection
          </h2>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-400">
          Connected live to local PostgreSQL via Drizzle ORM. All edits in this
          dashboard revalidate the public site immediately.
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
            <dt className="text-slate-500">Players Table</dt>
            <dd className="mt-0.5 font-mono font-semibold text-slate-100">
              {counts.players} rows
            </dd>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
            <dt className="text-slate-500">Fixtures Table</dt>
            <dd className="mt-0.5 font-mono font-semibold text-slate-100">
              {counts.fixtures} rows
            </dd>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
            <dt className="text-slate-500">Venues Table</dt>
            <dd className="mt-0.5 font-mono font-semibold text-slate-100">
              {counts.venues} rows
            </dd>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
            <dt className="text-slate-500">Inquiries / Gallery</dt>
            <dd className="mt-0.5 font-mono font-semibold text-slate-100">
              {counts.requests} / {counts.photos} rows
            </dd>
          </div>
        </dl>
      </div>

      <div className="rounded-xl border border-slate-800/90 bg-[#111622] p-6">
        <div className="flex items-center gap-2.5 text-amber-400">
          <Shield className="h-4 w-4" />
          <h2 className="font-heading text-lg font-bold uppercase tracking-wide text-slate-100">
            Security &amp; Session
          </h2>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-400">
          Admin authentication uses an HMAC-SHA256 signed <code className="text-slate-200">HttpOnly</code> cookie.
          Update <code className="text-slate-200">ADMIN_PASSWORD</code> and{" "}
          <code className="text-slate-200">ADMIN_SESSION_SECRET</code> in{" "}
          <code className="text-slate-200">.env.local</code> before deploying to
          production.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-slate-800 pt-4">
          <Link
            href="/"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-3.5 text-xs font-medium text-slate-200 transition hover:bg-slate-800"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Public Site
          </Link>
          <button
            type="button"
            onClick={onRequestLogout}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-500/35 bg-red-500/10 px-3.5 text-xs font-semibold text-red-400 transition hover:bg-red-500/20 hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out of Admin Panel
          </button>
        </div>
      </div>
    </div>
  );
}

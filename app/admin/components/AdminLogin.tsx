"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Loader2,
  Lock,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { loginAdmin, loginModerator } from "../actions";

export default function AdminLogin() {
  const router = useRouter();
  const [roleTab, setRoleTab] = useState<"admin" | "moderator">("admin");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const res =
        roleTab === "admin"
          ? await loginAdmin(password)
          : await loginModerator(identifier, password);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <main
      className="flex min-h-screen flex-col items-center justify-center px-6 py-16 text-brand-snow"
      style={{
        background:
          "linear-gradient(155deg, #0047AB 0%, #003580 50%, #002366 100%)",
      }}
    >
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-snow/80 transition hover:text-brand-lime"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Public Site
        </Link>

        <div className="rounded-2xl border-2 border-brand-snow-border bg-brand-snow p-7 text-brand-ink shadow-[0_24px_64px_rgba(0,18,62,0.5)] sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-cobalt-deep text-brand-lime shadow-md">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-cobalt">
                Tactical Command Center
              </p>
              <h1 className="font-heading text-2xl font-bold uppercase text-brand-ink">
                Club Admin &amp; Moderators
              </h1>
            </div>
          </div>

          {/* Role Toggle */}
          <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl border border-brand-snow-border bg-brand-snow-soft p-1">
            <button
              type="button"
              onClick={() => {
                setRoleTab("admin");
                setError(null);
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                roleTab === "admin"
                  ? "bg-brand-cobalt-deep text-brand-lime shadow-xs"
                  : "text-brand-ink-muted hover:text-brand-ink"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Club Admin
            </button>
            <button
              type="button"
              onClick={() => {
                setRoleTab("moderator");
                setError(null);
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                roleTab === "moderator"
                  ? "bg-brand-cobalt-deep text-brand-lime shadow-xs"
                  : "text-brand-ink-muted hover:text-brand-ink"
              }`}
            >
              <UserCheck className="h-3.5 w-3.5" />
              Zone Moderator
            </button>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-brand-ink-muted">
            {roleTab === "admin"
              ? "Sign in as Super Admin to manage all zones, squad players, bKash approvals, and zone moderators."
              : "Sign in with your assigned Zone Moderator phone/email and password to manage your zone (e.g. Mohammadpur)."}
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {error && (
              <p className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </p>
            )}

            {roleTab === "moderator" && (
              <div>
                <label
                  htmlFor="mod-id"
                  className="text-[11px] font-bold uppercase tracking-wider text-brand-ink-muted"
                >
                  Moderator Phone or Email
                </label>
                <Input
                  id="mod-id"
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="01XXXXXXXXX or mod@11brothers.fc"
                  className="mt-1.5"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="admin-password"
                className="text-[11px] font-bold uppercase tracking-wider text-brand-ink-muted"
              >
                {roleTab === "admin" ? "Admin Password" : "Moderator Password"}
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-ink-muted" />
                <Input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="pl-9"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-lime px-5 text-sm font-bold text-brand-ink shadow-[0_0_24px_rgba(245,184,46,0.35)] transition hover:bg-brand-lime-bright disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : roleTab === "admin" ? (
                "Unlock Command Center"
              ) : (
                "Sign In as Zone Moderator"
              )}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Lock, ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { loginAdmin } from "../actions";

export default function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await loginAdmin(password);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#0B0F17] px-6 py-16 text-slate-100">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition hover:text-slate-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Public Site
        </Link>

        <div className="rounded-xl border border-slate-800/90 bg-[#111622] p-7 shadow-2xl sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-400">
                Tactical Command Center
              </p>
              <h1 className="font-heading text-2xl font-bold uppercase text-slate-50">
                Club Admin Dashboard
              </h1>
            </div>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Sign in to manage squad players, portraits, match results, venues,
            analytics, and incoming inquiries.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <p className="rounded-lg border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
                {error}
              </p>
            )}

            <div>
              <label
                htmlFor="admin-password"
                className="text-[11px] font-semibold uppercase tracking-wider text-slate-400"
              >
                Admin Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <Input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="border-slate-800 bg-[#0B0F17] pl-9 text-slate-100 placeholder:text-slate-500 focus:border-emerald-500/70 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                "Unlock Command Center"
              )}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

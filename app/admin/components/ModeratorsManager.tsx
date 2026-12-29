"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, ShieldCheck, Trash2, UserCheck, UserX } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  createZoneModerator,
  deleteZoneModerator,
  toggleZoneModeratorActive,
} from "../actions";

export type AdminModerator = {
  id: number;
  name: string;
  identifier: string;
  zone: string;
  active: boolean;
  createdAt: string;
};

export default function ModeratorsManager({
  moderators,
  onNotify,
}: {
  moderators: AdminModerator[];
  onNotify: (msg: string, tone?: "success" | "error") => void;
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [zone, setZone] = useState("Mohammadpur");
  const [password, setPassword] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await createZoneModerator({
        name,
        identifier,
        zone,
        password,
      });
      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }
      onNotify(`${name} added as ${zone} Zone Moderator!`);
      setName("");
      setIdentifier("");
      setPassword("");
      router.refresh();
    });
  }

  function handleToggle(mod: AdminModerator) {
    startTransition(async () => {
      const res = await toggleZoneModeratorActive(mod.id, !mod.active);
      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }
      onNotify(
        mod.active
          ? `${mod.name} paused.`
          : `${mod.name} reactivated.`
      );
      router.refresh();
    });
  }

  function handleDelete(mod: AdminModerator) {
    if (!confirm(`Remove ${mod.name} (${mod.zone} Moderator)?`)) return;
    startTransition(async () => {
      const res = await deleteZoneModerator(mod.id);
      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }
      onNotify("Zone moderator removed.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {/* Create Zone Moderator Form */}
      <div className="snow-panel rounded-xl p-6">
        <div className="flex items-center gap-2.5 text-brand-cobalt">
          <ShieldCheck className="h-5 w-5" />
          <h2 className="font-heading text-2xl font-bold uppercase text-brand-ink">
            Assign Zone Moderator
          </h2>
        </div>
        <p className="mt-1 text-xs text-brand-ink-muted">
          Zone Moderators can log into `/admin` (using the Zone Moderator tab)
          to manage their zone&apos;s players, Captain/Vice Captain, matches,
          venues, gallery, and approve bKash player registrations.
        </p>

        <form
          onSubmit={handleCreate}
          className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
              Moderator Name *
            </label>
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Shawon Ahmed"
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
              Login Phone or Email *
            </label>
            <Input
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="01XXXXXXXXX or email"
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
              Assigned Zone *
            </label>
            <Input
              required
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              placeholder="Mohammadpur"
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
              Password *
            </label>
            <Input
              required
              minLength={6}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 6 characters"
              className="mt-1"
            />
          </div>
          <div className="flex justify-end sm:col-span-2 lg:col-span-4">
            <Button type="submit" disabled={isPending}>
              <Plus className="h-4 w-4" />
              {isPending ? "Creating..." : "Create Zone Moderator"}
            </Button>
          </div>
        </form>
      </div>

      {/* Moderators List */}
      <div className="snow-panel overflow-hidden rounded-xl">
        <div className="border-b border-brand-snow-border bg-brand-cobalt-deep px-5 py-3 text-xs font-bold uppercase tracking-wider text-brand-snow">
          Active Zone Moderators ({moderators.length})
        </div>

        {moderators.length === 0 ? (
          <p className="p-8 text-center text-sm text-brand-ink-muted">
            No zone moderators assigned yet. Create one above for Mohammadpur
            Zone.
          </p>
        ) : (
          <div className="divide-y divide-brand-snow-border bg-white">
            {moderators.map((mod) => (
              <div
                key={mod.id}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-heading text-lg font-bold text-brand-ink">
                      {mod.name}
                    </span>
                    <Badge variant="cobalt">{mod.zone} Zone</Badge>
                    <Badge variant={mod.active ? "win" : "loss"}>
                      {mod.active ? "Active" : "Disabled"}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-brand-ink-muted">
                    Login ID:{" "}
                    <span className="font-mono font-semibold text-brand-ink">
                      {mod.identifier}
                    </span>{" "}
                    &middot; Added{" "}
                    {new Date(mod.createdAt).toLocaleDateString("en-GB")}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outlineLight"
                    size="sm"
                    disabled={isPending}
                    onClick={() => handleToggle(mod)}
                  >
                    {mod.active ? (
                      <>
                        <UserX className="h-3.5 w-3.5 text-rose-600" />
                        Disable
                      </>
                    ) : (
                      <>
                        <UserCheck className="h-3.5 w-3.5 text-brand-cobalt" />
                        Enable
                      </>
                    )}
                  </Button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDelete(mod)}
                    aria-label={`Remove ${mod.name}`}
                    className="rounded-lg p-2 text-rose-600 hover:bg-rose-500/12"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

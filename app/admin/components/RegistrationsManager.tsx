"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Phone,
  Trash2,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PlayerAvatar from "@/app/components/PlayerAvatar";
import {
  approvePlayerRegistration,
  deletePlayerRegistration,
  rejectPlayerRegistration,
} from "../actions";

export type AdminRegistration = {
  id: number;
  phone: string;
  fullName: string;
  nickname: string | null;
  jerseyNumber: number;
  positionsShort: string[];
  age: number;
  height: number | null;
  weight: number | null;
  preferredFoot: string;
  zone: string;
  previousTeam: string | null;
  photo: string | null;
  guardianContact: string | null;
  bkashReference: string;
  bkashSenderPhone: string | null;
  status: string;
  rejectionReason: string | null;
  approvedPlayerId: number | null;
  reviewedBy: string | null;
  createdAt: string;
};

export default function RegistrationsManager({
  registrations,
  onNotify,
}: {
  registrations: AdminRegistration[];
  onNotify: (msg: string, tone?: "success" | "error") => void;
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<"pending" | "approved" | "rejected" | "all">(
    "pending"
  );
  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [isPending, startTransition] = useTransition();

  const counts = {
    pending: registrations.filter((r) => r.status === "pending").length,
    approved: registrations.filter((r) => r.status === "approved").length,
    rejected: registrations.filter((r) => r.status === "rejected").length,
    all: registrations.length,
  };

  const visible =
    filter === "all"
      ? registrations
      : registrations.filter((r) => r.status === filter);

  function handleApprove(reg: AdminRegistration) {
    if (
      !confirm(
        `Verify bKash TrxID "${reg.bkashReference}" and approve ${reg.fullName} into the official Player List?`
      )
    ) {
      return;
    }

    startTransition(async () => {
      const res = await approvePlayerRegistration(reg.id);
      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }
      onNotify(`${reg.fullName} approved & added to the official Player List!`);
      router.refresh();
    });
  }

  function handleRejectSubmit(reg: AdminRegistration) {
    startTransition(async () => {
      const res = await rejectPlayerRegistration(reg.id, rejectReason);
      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }
      onNotify(`${reg.fullName}'s registration marked as rejected.`);
      setRejectingId(null);
      setRejectReason("");
      router.refresh();
    });
  }

  function handleDelete(reg: AdminRegistration) {
    if (!confirm(`Delete registration record for ${reg.fullName}?`)) return;
    startTransition(async () => {
      const res = await deletePlayerRegistration(reg.id);
      if (!res.ok) {
        onNotify(res.error, "error");
        return;
      }
      onNotify("Registration record removed.");
      router.refresh();
    });
  }

  return (
    <div className="space-y-5">
      {/* Status filter pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(["pending", "approved", "rejected", "all"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-lg border px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                filter === tab
                  ? "border-brand-lime bg-brand-lime text-brand-ink shadow-xs"
                  : "border-brand-snow/20 bg-brand-cobalt-deep/75 text-brand-snow/80 hover:border-brand-snow/45 hover:text-brand-snow"
              }`}
            >
              {tab} ({counts[tab]})
            </button>
          ))}
        </div>

        <p className="text-xs text-brand-snow/75">
          Verify the bKash TrxID before approving — approved players are added
          automatically to `/players`.
        </p>
      </div>

      {visible.length === 0 ? (
        <div className="snow-panel rounded-xl p-10 text-center">
          <p className="font-heading text-xl font-bold text-brand-ink">
            No {filter === "all" ? "" : filter} player registrations
          </p>
          <p className="mt-1 text-sm text-brand-ink-muted">
            When players register at `/account` with their details and bKash
            reference number, they will appear here for verification.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((reg) => (
            <div key={reg.id} className="snow-panel rounded-xl p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                {/* Player Info */}
                <div className="flex items-start gap-4">
                  <PlayerAvatar
                    photo={reg.photo}
                    fullName={reg.fullName}
                    jerseyNumber={reg.jerseyNumber}
                    size="md"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-heading text-xl font-bold text-brand-ink">
                        {reg.fullName}
                      </h3>
                      {reg.nickname && (
                        <span className="text-xs font-semibold text-brand-cobalt">
                          &ldquo;{reg.nickname}&rdquo;
                        </span>
                      )}
                      <Badge variant="cobalt">{reg.zone} Zone</Badge>
                      {reg.status === "pending" && (
                        <Badge variant="default">Pending Verification</Badge>
                      )}
                      {reg.status === "approved" && (
                        <Badge variant="win">Approved</Badge>
                      )}
                      {reg.status === "rejected" && (
                        <Badge variant="loss">Rejected</Badge>
                      )}
                    </div>

                    <p className="mt-1 text-xs text-brand-ink-muted">
                      Preferred #{reg.jerseyNumber} &middot;{" "}
                      <span className="font-semibold text-brand-ink">
                        {reg.positionsShort.join(", ")}
                      </span>{" "}
                      &middot; Age {reg.age} &middot; {reg.preferredFoot} foot
                      {reg.height ? ` · ${reg.height} cm` : ""}
                      {reg.weight ? ` · ${reg.weight} kg` : ""}
                    </p>

                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-brand-ink-muted">
                      <a
                        href={`tel:${reg.phone}`}
                        className="inline-flex items-center gap-1 font-semibold text-brand-cobalt hover:underline"
                      >
                        <Phone className="h-3 w-3" />
                        {reg.phone}
                      </a>
                      {reg.guardianContact && (
                        <span>Emergency: {reg.guardianContact}</span>
                      )}
                      <span>
                        Submitted{" "}
                        {new Date(reg.createdAt).toLocaleString("en-GB")}
                      </span>
                    </div>
                  </div>
                </div>

                {/* bKash Reference Verification Card */}
                <div className="flex flex-col gap-2 rounded-xl border-2 border-brand-lime bg-brand-cobalt-deep px-4 py-3 text-brand-snow sm:min-w-[260px]">
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-brand-lime">
                    <CreditCard className="h-3.5 w-3.5" />
                    bKash Reference / TrxID
                  </div>
                  <p className="font-mono text-lg font-bold tracking-wider text-brand-snow">
                    {reg.bkashReference}
                  </p>
                  {reg.bkashSenderPhone && (
                    <p className="text-[11px] text-brand-snow/75">
                      Sender: {reg.bkashSenderPhone}
                    </p>
                  )}
                </div>
              </div>

              {reg.rejectionReason && reg.status === "rejected" && (
                <p className="mt-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-700">
                  <span className="font-bold">Rejection Reason:</span>{" "}
                  {reg.rejectionReason}
                </p>
              )}

              {/* Inline reject reason form */}
              {rejectingId === reg.id && (
                <div className="mt-4 flex flex-col gap-2 rounded-xl border border-rose-500/30 bg-rose-500/8 p-3 sm:flex-row">
                  <Input
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Reason (e.g. bKash TrxID not found or mismatched amount)"
                    className="flex-1"
                  />
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      disabled={isPending}
                      onClick={() => handleRejectSubmit(reg)}
                    >
                      Confirm Reject
                    </Button>
                    <Button
                      type="button"
                      variant="outlineLight"
                      size="sm"
                      onClick={() => {
                        setRejectingId(null);
                        setRejectReason("");
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              {/* Actions Footer */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-brand-snow-border pt-3">
                <p className="text-[11px] text-brand-ink-muted">
                  {reg.reviewedBy
                    ? `Reviewed by ${reg.reviewedBy}`
                    : "Awaiting bKash verification"}
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  {reg.status !== "approved" && (
                    <Button
                      type="button"
                      size="sm"
                      disabled={isPending}
                      onClick={() => handleApprove(reg)}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Verify &amp; Approve Player
                    </Button>
                  )}

                  {reg.status === "pending" && rejectingId !== reg.id && (
                    <Button
                      type="button"
                      variant="outlineLight"
                      size="sm"
                      disabled={isPending}
                      onClick={() => {
                        setRejectingId(reg.id);
                        setRejectReason("");
                      }}
                    >
                      <XCircle className="h-4 w-4 text-rose-600" />
                      Reject
                    </Button>
                  )}

                  {reg.status === "approved" && reg.approvedPlayerId && (
                    <Link
                      href={`/players/${reg.approvedPlayerId}`}
                      target="_blank"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-brand-cobalt px-3 py-1.5 text-xs font-semibold text-brand-snow hover:bg-brand-cobalt-bright"
                    >
                      View Player Profile
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  )}

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleDelete(reg)}
                    aria-label={`Delete registration for ${reg.fullName}`}
                    className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-500/12"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

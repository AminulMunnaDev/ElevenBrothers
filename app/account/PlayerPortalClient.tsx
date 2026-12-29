"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  ImagePlus,
  LogIn,
  LogOut,
  Save,
  UserPlus,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import PlayerAvatar from "../components/PlayerAvatar";
import {
  loginPlayerAccount,
  logoutPlayerAccount,
  registerPlayerAccount,
  updateMyRegistration,
} from "./actions";

export type PlayerRegistrationDTO = {
  id: number;
  phone: string;
  fullName: string;
  nickname: string | null;
  jerseyNumber: number;
  positionsShort: string[];
  age: number;
  dateOfBirth: string | null;
  height: number | null;
  weight: number | null;
  preferredFoot: string;
  zone: string;
  previousTeam: string | null;
  photo: string | null;
  guardianContact: string | null;
  facebook: string | null;
  instagram: string | null;
  youtube: string | null;
  bkashReference: string;
  bkashSenderPhone: string | null;
  status: string;
  rejectionReason: string | null;
  approvedPlayerId: number | null;
  reviewedBy: string | null;
  createdAt: string;
};

const ALL_POSITIONS = ["GK", "CB", "LB", "RB", "DM", "CM", "AM", "LW", "RW", "CF"];

export default function PlayerPortalClient({
  registration,
}: {
  registration: PlayerRegistrationDTO | null;
}) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<"register" | "login">("register");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Login form state
  const [loginPhone, setLoginPhone] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Registration / Edit form state
  const [form, setForm] = useState({
    fullName: registration?.fullName ?? "",
    nickname: registration?.nickname ?? "",
    phone: registration?.phone ?? "",
    password: "",
    jerseyNumber: String(registration?.jerseyNumber ?? 11),
    positionsShort: registration?.positionsShort ?? ["CM"],
    age: String(registration?.age ?? 20),
    dateOfBirth: registration?.dateOfBirth ?? "",
    height: registration?.height != null ? String(registration.height) : "",
    weight: registration?.weight != null ? String(registration.weight) : "",
    preferredFoot: registration?.preferredFoot ?? "Right",
    zone: registration?.zone ?? "Mohammadpur",
    previousTeam: registration?.previousTeam ?? "",
    photo: registration?.photo ?? "",
    guardianContact: registration?.guardianContact ?? "",
    facebook: registration?.facebook ?? "",
    instagram: registration?.instagram ?? "",
    youtube: registration?.youtube ?? "",
    bkashReference: registration?.bkashReference ?? "",
    bkashSenderPhone: registration?.bkashSenderPhone ?? "",
  });

  function togglePosition(pos: string) {
    setForm((prev) => {
      const exists = prev.positionsShort.includes(pos);
      if (exists && prev.positionsShort.length === 1) return prev;
      return {
        ...prev,
        positionsShort: exists
          ? prev.positionsShort.filter((p) => p !== pos)
          : [...prev.positionsShort, pos],
      };
    });
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/player/upload", {
        method: "POST",
        body: fd,
      });
      const json = (await res.json()) as {
        ok: boolean;
        url?: string;
        error?: string;
      };
      if (!json.ok || !json.url) {
        setError(json.error ?? "Could not upload portrait.");
        return;
      }
      setForm((prev) => ({ ...prev, photo: json.url! }));
    } catch {
      setError("Portrait upload failed.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await registerPlayerAccount({
        fullName: form.fullName,
        nickname: form.nickname,
        phone: form.phone,
        password: form.password,
        jerseyNumber: Number(form.jerseyNumber) || 0,
        positionsShort: form.positionsShort,
        age: Number(form.age) || 20,
        dateOfBirth: form.dateOfBirth,
        height: form.height ? Number(form.height) : null,
        weight: form.weight ? Number(form.weight) : null,
        preferredFoot: form.preferredFoot,
        zone: form.zone,
        previousTeam: form.previousTeam,
        photo: form.photo,
        guardianContact: form.guardianContact,
        facebook: form.facebook,
        instagram: form.instagram,
        youtube: form.youtube,
        bkashReference: form.bkashReference,
        bkashSenderPhone: form.bkashSenderPhone,
      });

      if (!res.ok) {
        setError(res.error);
        return;
      }

      setSuccess("Account created! Your bKash reference is awaiting verification.");
      router.refresh();
    });
  }

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await loginPlayerAccount(loginPhone, loginPassword);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      router.refresh();
    });
  }

  function handleUpdatePending(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await updateMyRegistration({
        fullName: form.fullName,
        nickname: form.nickname,
        jerseyNumber: Number(form.jerseyNumber) || 0,
        positionsShort: form.positionsShort,
        age: Number(form.age) || 20,
        preferredFoot: form.preferredFoot,
        guardianContact: form.guardianContact,
        bkashReference: form.bkashReference,
        bkashSenderPhone: form.bkashSenderPhone,
        photo: form.photo,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setSuccess("Details & bKash reference updated and resubmitted for verification!");
      router.refresh();
    });
  }

  function handleLogout() {
    startTransition(async () => {
      await logoutPlayerAccount();
      router.refresh();
    });
  }

  // -------------------------------------------------------------------------
  // Authenticated Player Status Dashboard
  // -------------------------------------------------------------------------
  if (registration) {
    const isApproved = registration.status === "approved";
    const isRejected = registration.status === "rejected";

    return (
      <div className="mt-8 space-y-6">
        {/* Status Banner */}
        <div className="snow-panel rounded-2xl p-6 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <PlayerAvatar
                photo={registration.photo}
                fullName={registration.fullName}
                jerseyNumber={registration.jerseyNumber}
                size="lg"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {isApproved ? (
                    <Badge variant="win">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approved &middot; Official Player
                    </Badge>
                  ) : isRejected ? (
                    <Badge variant="loss">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Verification Rejected
                    </Badge>
                  ) : (
                    <Badge variant="default">
                      <Clock className="h-3.5 w-3.5" />
                      Pending Admin Verification
                    </Badge>
                  )}
                  <Badge variant="cobalt">{registration.zone} Zone</Badge>
                </div>

                <h2 className="mt-2 font-heading text-2xl font-bold uppercase text-brand-ink sm:text-3xl">
                  {registration.fullName}
                </h2>
                <p className="text-xs text-brand-ink-muted">
                  Phone: <span className="font-semibold text-brand-ink">{registration.phone}</span>{" "}
                  &middot; Preferred #{registration.jerseyNumber} &middot;{" "}
                  {registration.positionsShort.join(", ")}
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="outlineLight"
              size="sm"
              disabled={isPending}
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
              Log Out
            </Button>
          </div>

          {/* bKash Verification Box */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-snow-border bg-brand-snow-soft p-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-cobalt-deep text-brand-lime">
                <CreditCard className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-brand-ink-muted">
                  bKash Reference / TrxID
                </p>
                <p className="font-mono text-base font-bold text-brand-cobalt">
                  {registration.bkashReference}
                </p>
                {registration.bkashSenderPhone && (
                  <p className="text-xs text-brand-ink-muted">
                    Sender: {registration.bkashSenderPhone}
                  </p>
                )}
              </div>
            </div>

            {isApproved && registration.approvedPlayerId && (
              <Link
                href={`/players/${registration.approvedPlayerId}`}
                className="inline-flex items-center gap-2 rounded-lg bg-brand-lime px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-brand-ink shadow-sm transition hover:bg-brand-lime-bright"
              >
                View My Official Player Profile
                <ExternalLink className="h-4 w-4" />
              </Link>
            )}
          </div>

          {isRejected && registration.rejectionReason && (
            <div className="mt-4 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-700">
              <span className="font-bold">Admin Note:</span>{" "}
              {registration.rejectionReason}
            </div>
          )}

          {!isApproved && (
            <p className="mt-4 text-xs text-brand-ink-muted">
              Once our Club Admin or {registration.zone} Zone Moderator verifies
              your bKash reference and approves your registration, your profile
              will automatically appear in the public{" "}
              <Link href="/players" className="font-bold text-brand-cobalt underline">
                Players List
              </Link>
              .
            </p>
          )}
        </div>

        {/* Allow editing / resubmitting if pending or rejected */}
        {!isApproved && (
          <div className="snow-panel rounded-2xl p-6 sm:p-7">
            <h3 className="font-heading text-xl font-bold uppercase text-brand-ink">
              Update Profile or bKash Reference
            </h3>
            <p className="mt-1 text-xs text-brand-ink-muted">
              Need to fix a typo in your bKash TrxID or player details? Update
              below and resubmit.
            </p>

            {error && (
              <p className="mt-4 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-700">
                {error}
              </p>
            )}
            {success && (
              <p className="mt-4 rounded-xl border border-brand-lime bg-brand-lime/25 px-4 py-3 text-xs font-bold text-brand-ink">
                {success}
              </p>
            )}

            <form onSubmit={handleUpdatePending} className="mt-5 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                    Full Name *
                  </label>
                  <Input
                    required
                    value={form.fullName}
                    onChange={(e) =>
                      setForm({ ...form, fullName: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                    Nickname
                  </label>
                  <Input
                    value={form.nickname}
                    onChange={(e) =>
                      setForm({ ...form, nickname: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                    Preferred Jersey # *
                  </label>
                  <Input
                    type="number"
                    min={0}
                    required
                    value={form.jerseyNumber}
                    onChange={(e) =>
                      setForm({ ...form, jerseyNumber: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                    bKash Reference / TrxID *
                  </label>
                  <Input
                    required
                    value={form.bkashReference}
                    onChange={(e) =>
                      setForm({ ...form, bkashReference: e.target.value })
                    }
                    placeholder="e.g. BKX92K4L1M"
                    className="mt-1 font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                    bKash Sender Phone
                  </label>
                  <Input
                    type="tel"
                    value={form.bkashSenderPhone}
                    onChange={(e) =>
                      setForm({ ...form, bkashSenderPhone: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                    Emergency Contact
                  </label>
                  <Input
                    type="tel"
                    value={form.guardianContact}
                    onChange={(e) =>
                      setForm({ ...form, guardianContact: e.target.value })
                    }
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Positions
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {ALL_POSITIONS.map((pos) => {
                    const active = form.positionsShort.includes(pos);
                    return (
                      <button
                        key={pos}
                        type="button"
                        onClick={() => togglePosition(pos)}
                        className={`rounded-lg border px-3 py-1.5 font-heading text-xs font-bold uppercase tracking-wider transition ${
                          active
                            ? "border-brand-lime bg-brand-lime text-brand-ink"
                            : "border-brand-snow-border bg-white text-brand-ink-muted hover:border-brand-cobalt"
                        }`}
                      >
                        {pos}
                      </button>
                    );
                  })}
                </div>
              </div>

              <Button type="submit" disabled={isPending}>
                <Save className="h-4 w-4" />
                {isPending ? "Saving..." : "Save & Resubmit for Verification"}
              </Button>
            </form>
          </div>
        )}
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Unauthenticated: Register + Login Tabs
  // -------------------------------------------------------------------------
  return (
    <div className="mt-8">
      {/* Mode Switcher */}
      <div className="inline-flex items-center gap-1 rounded-xl border border-brand-snow/20 bg-brand-cobalt-deep/85 p-1">
        <button
          type="button"
          onClick={() => {
            setMode("register");
            setError(null);
          }}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
            mode === "register"
              ? "bg-brand-lime text-brand-ink"
              : "text-brand-snow/75 hover:text-brand-snow"
          }`}
        >
          <UserPlus className="h-3.5 w-3.5" />
          New Player Registration
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setError(null);
          }}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
            mode === "login"
              ? "bg-brand-lime text-brand-ink"
              : "text-brand-snow/75 hover:text-brand-snow"
          }`}
        >
          <LogIn className="h-3.5 w-3.5" />
          Player Login
        </button>
      </div>

      <div className="snow-panel mt-5 rounded-2xl p-6 sm:p-8">
        {error && (
          <p className="mb-5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-700">
            {error}
          </p>
        )}
        {success && (
          <p className="mb-5 rounded-xl border border-brand-lime bg-brand-lime/25 px-4 py-3 text-sm font-bold text-brand-ink">
            {success}
          </p>
        )}

        {mode === "login" ? (
          <form onSubmit={handleLogin} className="max-w-md space-y-4">
            <div>
              <h2 className="font-heading text-2xl font-bold uppercase text-brand-ink">
                Player Sign In
              </h2>
              <p className="mt-1 text-xs text-brand-ink-muted">
                Log in with the phone number and password you used during
                registration to check your approval status.
              </p>
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                Phone Number *
              </label>
              <Input
                required
                type="tel"
                value={loginPhone}
                onChange={(e) => setLoginPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="mt-1"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                Password *
              </label>
              <Input
                required
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter your password"
                className="mt-1"
              />
            </div>

            <Button type="submit" size="lg" disabled={isPending}>
              {isPending ? "Signing in..." : "Log In to Player Portal"}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-6">
            <div>
              <h2 className="font-heading text-2xl font-bold uppercase text-brand-ink">
                Official Player Registration
              </h2>
              <p className="mt-1 text-xs text-brand-ink-muted">
                Fill in all your player details and bKash payment reference. An
                Admin or Zone Moderator will verify your payment and add you to
                the official squad roster.
              </p>
            </div>

            {/* Portrait Upload */}
            <div className="flex flex-col gap-4 rounded-xl border border-brand-snow-border bg-brand-snow-soft p-4 sm:flex-row sm:items-center">
              <PlayerAvatar
                photo={form.photo || null}
                fullName={form.fullName || "Player"}
                jerseyNumber={Number(form.jerseyNumber) || 0}
                size="lg"
              />
              <div className="flex-1 space-y-2">
                <p className="font-heading text-sm font-bold uppercase text-brand-cobalt">
                  Player Portrait (Optional)
                </p>
                <p className="text-xs text-brand-ink-muted">
                  Upload a clear jersey or portrait photo (JPG, PNG, WebP — max
                  5 MB).
                </p>
                <div className="flex flex-wrap gap-2">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={uploading}
                    onClick={() => fileRef.current?.click()}
                  >
                    <ImagePlus className="h-4 w-4 text-brand-lime" />
                    {uploading ? "Uploading..." : "Upload Portrait"}
                  </Button>
                  {form.photo && (
                    <Button
                      type="button"
                      variant="outlineLight"
                      size="sm"
                      onClick={() => setForm({ ...form, photo: "" })}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {/* Account Credentials */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="sm:col-span-2 lg:col-span-1">
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Full Name *
                </label>
                <Input
                  required
                  value={form.fullName}
                  onChange={(e) =>
                    setForm({ ...form, fullName: e.target.value })
                  }
                  placeholder="Your full name"
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Phone Number (Login ID) *
                </label>
                <Input
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="01XXXXXXXXX"
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Create Password *
                </label>
                <Input
                  required
                  minLength={6}
                  type="password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  placeholder="Min 6 characters"
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Nickname
                </label>
                <Input
                  value={form.nickname}
                  onChange={(e) =>
                    setForm({ ...form, nickname: e.target.value })
                  }
                  placeholder="Optional"
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Preferred Jersey # *
                </label>
                <Input
                  required
                  type="number"
                  min={0}
                  max={99}
                  value={form.jerseyNumber}
                  onChange={(e) =>
                    setForm({ ...form, jerseyNumber: e.target.value })
                  }
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Zone *
                </label>
                <Input
                  required
                  value={form.zone}
                  onChange={(e) => setForm({ ...form, zone: e.target.value })}
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Age *
                </label>
                <Input
                  required
                  type="number"
                  min={10}
                  max={70}
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Date of Birth
                </label>
                <Input
                  type="date"
                  value={form.dateOfBirth}
                  onChange={(e) =>
                    setForm({ ...form, dateOfBirth: e.target.value })
                  }
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Preferred Foot *
                </label>
                <select
                  value={form.preferredFoot}
                  onChange={(e) =>
                    setForm({ ...form, preferredFoot: e.target.value })
                  }
                  className="mt-1 flex h-10 w-full rounded-lg border border-brand-snow-border bg-white px-3 text-sm text-brand-ink focus:border-brand-cobalt focus:outline-none focus:ring-2 focus:ring-brand-lime/60"
                >
                  <option value="Right">Right</option>
                  <option value="Left">Left</option>
                  <option value="Both">Both</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Height (cm)
                </label>
                <Input
                  type="number"
                  value={form.height}
                  onChange={(e) => setForm({ ...form, height: e.target.value })}
                  placeholder="e.g. 175"
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Weight (kg)
                </label>
                <Input
                  type="number"
                  value={form.weight}
                  onChange={(e) => setForm({ ...form, weight: e.target.value })}
                  placeholder="e.g. 68"
                  className="mt-1"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Emergency / Guardian Contact
                </label>
                <Input
                  type="tel"
                  value={form.guardianContact}
                  onChange={(e) =>
                    setForm({ ...form, guardianContact: e.target.value })
                  }
                  placeholder="01XXXXXXXXX"
                  className="mt-1"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                  Previous Team (Optional)
                </label>
                <Input
                  value={form.previousTeam}
                  onChange={(e) =>
                    setForm({ ...form, previousTeam: e.target.value })
                  }
                  placeholder="e.g. Dhaka Academy / Local Club"
                  className="mt-1"
                />
              </div>
            </div>

            {/* Positions */}
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-brand-ink-muted">
                Positions * (first selected is primary)
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {ALL_POSITIONS.map((pos) => {
                  const active = form.positionsShort.includes(pos);
                  return (
                    <button
                      type="button"
                      key={pos}
                      onClick={() => togglePosition(pos)}
                      className={`rounded-lg border px-3 py-1.5 font-heading text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                        active
                          ? "border-brand-lime bg-brand-lime text-brand-ink shadow-xs"
                          : "border-brand-snow-border bg-white text-brand-ink-muted hover:border-brand-cobalt hover:text-brand-cobalt"
                      }`}
                    >
                      {pos}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* bKash Payment Verification Section */}
            <div className="rounded-2xl border-2 border-brand-lime bg-brand-cobalt-deep p-5 text-brand-snow">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-lime text-brand-ink">
                  <CreditCard className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-heading text-lg font-bold uppercase tracking-wide text-brand-lime">
                    bKash Registration Payment Verification
                  </h3>
                  <p className="text-xs text-brand-snow/75">
                    Enter your bKash Transaction / Reference ID so our Club
                    Admin or Zone Moderator can verify your payment and approve
                    your squad spot.
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-brand-snow/80">
                    bKash Reference / TrxID *
                  </label>
                  <Input
                    required
                    value={form.bkashReference}
                    onChange={(e) =>
                      setForm({ ...form, bkashReference: e.target.value })
                    }
                    placeholder="e.g. BKX92K4L1M"
                    className="mt-1 font-mono font-bold uppercase"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-brand-snow/80">
                    bKash Sender Number
                  </label>
                  <Input
                    type="tel"
                    value={form.bkashSenderPhone}
                    onChange={(e) =>
                      setForm({ ...form, bkashSenderPhone: e.target.value })
                    }
                    placeholder="01XXXXXXXXX (if different)"
                    className="mt-1"
                  />
                </div>
              </div>
            </div>

            {/* Social Media (Optional) */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-brand-ink-muted">
                  Facebook URL (Optional)
                </label>
                <Input
                  type="url"
                  value={form.facebook}
                  onChange={(e) =>
                    setForm({ ...form, facebook: e.target.value })
                  }
                  placeholder="https://facebook.com/..."
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-brand-ink-muted">
                  Instagram URL (Optional)
                </label>
                <Input
                  type="url"
                  value={form.instagram}
                  onChange={(e) =>
                    setForm({ ...form, instagram: e.target.value })
                  }
                  placeholder="https://instagram.com/..."
                  className="mt-1"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-brand-ink-muted">
                  YouTube URL (Optional)
                </label>
                <Input
                  type="url"
                  value={form.youtube}
                  onChange={(e) =>
                    setForm({ ...form, youtube: e.target.value })
                  }
                  placeholder="https://youtube.com/..."
                  className="mt-1"
                />
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={isPending || uploading}
              className="w-full sm:w-auto"
            >
              {isPending
                ? "Submitting Registration..."
                : "Submit Registration & Sign In"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}

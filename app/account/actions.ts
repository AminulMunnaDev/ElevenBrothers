"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { playerRegistrations } from "@/db/schema";
import { hashPassword, verifyPassword } from "@/lib/password";
import {
  clearPlayerSession,
  createPlayerSession,
  getPlayerSession,
} from "@/lib/player-auth";

export type PlayerActionResult<T = undefined> =
  | { ok: true; data?: T }
  | { ok: false; error: string };

export type RegisterPlayerInput = {
  fullName: string;
  nickname: string;
  phone: string;
  password: string;
  jerseyNumber: number;
  positionsShort: string[];
  age: number;
  dateOfBirth: string;
  height: number | null;
  weight: number | null;
  preferredFoot: string;
  zone: string;
  previousTeam: string;
  photo: string;
  guardianContact: string;
  facebook: string;
  instagram: string;
  youtube: string;
  bkashReference: string;
  bkashSenderPhone: string;
};

function normalizePhone(raw: string): string {
  return raw.replace(/\s+/g, "").trim();
}

export async function registerPlayerAccount(
  input: RegisterPlayerInput
): Promise<PlayerActionResult<{ id: number }>> {
  try {
    const fullName = input.fullName.trim();
    const phone = normalizePhone(input.phone);
    const password = input.password;
    const bkashReference = input.bkashReference.trim().toUpperCase();

    if (!fullName) {
      return { ok: false, error: "Full name is required." };
    }
    if (!phone || phone.length < 7) {
      return { ok: false, error: "A valid phone number is required." };
    }
    if (!password || password.length < 6) {
      return {
        ok: false,
        error: "Password must be at least 6 characters long.",
      };
    }
    if (!bkashReference || bkashReference.length < 4) {
      return {
        ok: false,
        error: "Please enter a valid bKash Transaction / Reference ID.",
      };
    }

    const existing = await db
      .select({ id: playerRegistrations.id })
      .from(playerRegistrations)
      .where(eq(playerRegistrations.phone, phone))
      .limit(1);

    if (existing.length > 0) {
      return {
        ok: false,
        error:
          "This phone number is already registered. Switch to Player Login to check your status.",
      };
    }

    const positionsShort =
      input.positionsShort.length > 0 ? input.positionsShort : ["CM"];

    const [created] = await db
      .insert(playerRegistrations)
      .values({
        phone,
        passwordHash: hashPassword(password),
        fullName,
        nickname: input.nickname.trim() || null,
        jerseyNumber: Math.max(0, Number(input.jerseyNumber) || 0),
        positionsShort,
        age: Math.max(10, Math.min(70, Number(input.age) || 20)),
        dateOfBirth: input.dateOfBirth.trim() || null,
        height:
          input.height != null && Number.isFinite(input.height)
            ? Number(input.height)
            : null,
        weight:
          input.weight != null && Number.isFinite(input.weight)
            ? Number(input.weight)
            : null,
        preferredFoot: input.preferredFoot.trim() || "Right",
        zone: input.zone.trim() || "Mohammadpur",
        previousTeam: input.previousTeam.trim() || null,
        photo: input.photo.trim() || null,
        guardianContact: input.guardianContact.trim() || null,
        facebook: input.facebook.trim() || null,
        instagram: input.instagram.trim() || null,
        youtube: input.youtube.trim() || null,
        bkashReference,
        bkashSenderPhone: normalizePhone(input.bkashSenderPhone) || phone,
        status: "pending",
      })
      .returning({ id: playerRegistrations.id });

    await createPlayerSession(created.id);
    revalidatePath("/account");
    revalidatePath("/admin");
    return { ok: true, data: { id: created.id } };
  } catch (err) {
    console.error("registerPlayerAccount error:", err);
    return { ok: false, error: "Could not complete registration." };
  }
}

export async function loginPlayerAccount(
  rawPhone: string,
  password: string
): Promise<PlayerActionResult> {
  try {
    const phone = normalizePhone(rawPhone);
    if (!phone || !password) {
      return { ok: false, error: "Phone number and password are required." };
    }

    const [reg] = await db
      .select()
      .from(playerRegistrations)
      .where(eq(playerRegistrations.phone, phone))
      .limit(1);

    if (!reg || !verifyPassword(password, reg.passwordHash)) {
      return { ok: false, error: "Invalid phone number or password." };
    }

    await createPlayerSession(reg.id);
    revalidatePath("/account");
    return { ok: true };
  } catch (err) {
    console.error("loginPlayerAccount error:", err);
    return { ok: false, error: "Failed to log in." };
  }
}

export async function updateMyRegistration(input: {
  fullName: string;
  nickname: string;
  jerseyNumber: number;
  positionsShort: string[];
  age: number;
  preferredFoot: string;
  guardianContact: string;
  bkashReference: string;
  bkashSenderPhone: string;
  photo: string;
}): Promise<PlayerActionResult> {
  try {
    const session = await getPlayerSession();
    if (!session) {
      return { ok: false, error: "Please log in first." };
    }

    const [reg] = await db
      .select()
      .from(playerRegistrations)
      .where(eq(playerRegistrations.id, session.registrationId))
      .limit(1);

    if (!reg) {
      return { ok: false, error: "Registration record not found." };
    }

    if (reg.status === "approved") {
      return {
        ok: false,
        error: "Your profile is already approved. Ask your Zone Moderator or Admin to make edits.",
      };
    }

    const bkashReference = input.bkashReference.trim().toUpperCase();
    if (!bkashReference || bkashReference.length < 4) {
      return { ok: false, error: "Valid bKash Reference ID is required." };
    }

    await db
      .update(playerRegistrations)
      .set({
        fullName: input.fullName.trim() || reg.fullName,
        nickname: input.nickname.trim() || null,
        jerseyNumber: Math.max(0, Number(input.jerseyNumber) || reg.jerseyNumber),
        positionsShort:
          input.positionsShort.length > 0
            ? input.positionsShort
            : reg.positionsShort,
        age: Math.max(10, Math.min(70, Number(input.age) || reg.age)),
        preferredFoot: input.preferredFoot.trim() || reg.preferredFoot,
        guardianContact: input.guardianContact.trim() || null,
        bkashReference,
        bkashSenderPhone: normalizePhone(input.bkashSenderPhone) || reg.phone,
        photo: input.photo.trim() || null,
        status: "pending",
        rejectionReason: null,
      })
      .where(eq(playerRegistrations.id, reg.id));

    revalidatePath("/account");
    revalidatePath("/admin");
    return { ok: true };
  } catch (err) {
    console.error("updateMyRegistration error:", err);
    return { ok: false, error: "Failed to update registration." };
  }
}

export async function logoutPlayerAccount(): Promise<PlayerActionResult> {
  await clearPlayerSession();
  revalidatePath("/account");
  return { ok: true };
}

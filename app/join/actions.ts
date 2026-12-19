"use server";

import { db } from "@/db";
import { joinRequests } from "@/db/schema";

export type JoinRequestInput = {
  name: string;
  phone: string;
  preferredPosition: string;
  message?: string;
};

export type JoinRequestResult =
  | { ok: true; id: number }
  | { ok: false; error: string };

export async function submitJoinRequest(
  input: JoinRequestInput
): Promise<JoinRequestResult> {
  const name = input.name.trim();
  const phone = input.phone.trim();
  const preferredPosition = input.preferredPosition.trim();
  const message = input.message?.trim() || null;

  if (!name || !phone || !preferredPosition) {
    return { ok: false, error: "Name, phone, and preferred position are required." };
  }

  try {
    const [inserted] = await db
      .insert(joinRequests)
      .values({
        name,
        phone,
        preferredPosition,
        message,
      })
      .returning({ id: joinRequests.id });

    return { ok: true, id: inserted.id };
  } catch (err) {
    console.error("Failed to save join request:", err);
    return { ok: false, error: "Could not save your inquiry. Please try again." };
  }
}

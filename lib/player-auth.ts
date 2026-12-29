import crypto from "crypto";
import { cookies } from "next/headers";

const PLAYER_COOKIE_NAME = "eleven_brothers_player";
const PLAYER_SESSION_MAX_AGE = 60 * 60 * 24 * 14; // 14 days

function getSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.ADMIN_PASSWORD ||
    "eleven-brothers-fallback-secret"
  );
}

function sign(payload: string): string {
  const sig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export async function createPlayerSession(
  registrationId: number
): Promise<void> {
  const exp = Date.now() + PLAYER_SESSION_MAX_AGE * 1000;
  const payload = `player:${registrationId}:${exp}`;
  const token = sign(payload);
  const cookieStore = await cookies();

  cookieStore.set(PLAYER_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: PLAYER_SESSION_MAX_AGE,
  });
}

export async function clearPlayerSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(PLAYER_COOKIE_NAME);
}

export async function getPlayerSession(): Promise<{
  registrationId: number;
} | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(PLAYER_COOKIE_NAME)?.value;
  if (!token) return null;

  const dotIdx = token.lastIndexOf(".");
  if (dotIdx <= 0) return null;

  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);

  const expectedSig = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");

  if (sig.length !== expectedSig.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
    return null;
  }

  const parts = payload.split(":");
  if (parts.length !== 3 || parts[0] !== "player") return null;

  const registrationId = Number(parts[1]);
  const exp = Number(parts[2]);
  if (!Number.isInteger(registrationId) || !Number.isFinite(exp) || Date.now() > exp) {
    return null;
  }

  return { registrationId };
}

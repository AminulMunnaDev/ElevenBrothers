import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "eleven_brothers_admin";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export type AdminSession =
  | {
      role: "admin";
      name: string;
      zone: null;
      moderatorId: null;
    }
  | {
      role: "moderator";
      name: string;
      zone: string;
      moderatorId: number;
    };

type TokenPayload = AdminSession & {
  exp: number;
};

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.ADMIN_PASSWORD ||
    "eleven-brothers-fallback-secret"
  );
}

function sha256(value: string): Buffer {
  return crypto.createHash("sha256").update(value).digest();
}

export function verifyAdminPassword(candidate: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  return crypto.timingSafeEqual(sha256(candidate), sha256(expected));
}

function signToken(payloadStr: string): string {
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadStr)
    .digest("hex");
  return `${payloadStr}.${sig}`;
}

function parseAndVerifyToken(token: string): AdminSession | null {
  const dotIdx = token.lastIndexOf(".");
  if (dotIdx <= 0) return null;

  const payloadStr = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadStr)
    .digest("hex");

  if (sig.length !== expectedSig.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) {
    return null;
  }

  // Backwards compatibility for legacy "admin:<expiresAt>" tokens
  if (payloadStr.startsWith("admin:")) {
    const expiresAt = Number(payloadStr.split(":")[1]);
    if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return null;
    return {
      role: "admin",
      name: "Club Admin",
      zone: null,
      moderatorId: null,
    };
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payloadStr, "base64url").toString("utf8")
    ) as TokenPayload;

    if (!decoded || typeof decoded.exp !== "number" || Date.now() > decoded.exp) {
      return null;
    }

    if (decoded.role === "admin") {
      return {
        role: "admin",
        name: decoded.name || "Club Admin",
        zone: null,
        moderatorId: null,
      };
    }

    if (
      decoded.role === "moderator" &&
      typeof decoded.zone === "string" &&
      decoded.zone.trim().length > 0 &&
      typeof decoded.moderatorId === "number"
    ) {
      return {
        role: "moderator",
        name: decoded.name || `${decoded.zone} Moderator`,
        zone: decoded.zone,
        moderatorId: decoded.moderatorId,
      };
    }

    return null;
  } catch {
    return null;
  }
}

export async function createAdminSession(
  session: AdminSession = {
    role: "admin",
    name: "Club Admin",
    zone: null,
    moderatorId: null,
  }
): Promise<void> {
  const payload: TokenPayload = {
    ...session,
    exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const token = signToken(encoded);
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return parseAndVerifyToken(token);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const session = await getAdminSession();
  return session !== null;
}

export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("Unauthorized");
  }
  return session;
}

export async function requireSuperAdmin(): Promise<AdminSession> {
  const session = await requireAdmin();
  if (session.role !== "admin") {
    throw new Error("Forbidden: Super Admin access required.");
  }
  return session;
}

export function canManageZone(session: AdminSession, zone: string): boolean {
  if (session.role === "admin") return true;
  return session.zone.toLowerCase() === zone.trim().toLowerCase();
}

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { getNeonAuth, isNeonAuthConfigured } from "@/lib/auth/server";
import { isDemoOfficeRuntime } from "@/lib/server/office-auth";

const STEWARD_COOKIE = "dc_steward";
const TTL_SECONDS = 8 * 60 * 60;

export type StewardActor = {
  kind: "demo" | "sso";
  email: string;
  name: string;
};

function code() {
  return (
    process.env.STEWARD_DEMO_CODE ??
    (isDemoOfficeRuntime() ? "steward-demo" : null)
  );
}

function secret() {
  return (
    process.env.STEWARD_COOKIE_SECRET ??
    (isDemoOfficeRuntime() ? "dev-steward-cookie-secret" : null)
  );
}

function sign(value: string) {
  const key = secret();
  if (!key) return null;
  return createHmac("sha256", key).update(value).digest("base64url");
}

function same(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function stewardSignIn(input: string) {
  if (!isDemoOfficeRuntime()) {
    return {
      ok: false as const,
      error: isNeonAuthConfigured() ? "USE_SSO" : "STEWARD_NOT_CONFIGURED",
    };
  }
  const expected = code();
  const signature = sign("steward");
  if (!expected || !signature) {
    return { ok: false as const, error: "STEWARD_NOT_CONFIGURED" };
  }
  if (input.trim() !== expected) {
    return { ok: false as const, error: "INVALID_CODE" };
  }

  const store = await cookies();
  store.set(STEWARD_COOKIE, signature, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    path: "/",
    maxAge: TTL_SECONDS,
  });
  return { ok: true as const };
}

export async function hasStewardAccess() {
  const store = await cookies();
  const value = store.get(STEWARD_COOKIE)?.value;
  if (!value) return false;
  const expected = sign("steward");
  return Boolean(expected && same(value, expected));
}

export async function getStewardActor(): Promise<StewardActor | null> {
  if (isDemoOfficeRuntime() && (await hasStewardAccess())) {
    return {
      kind: "demo",
      email: "steward@demo.local",
      name: "Demo steward",
    };
  }

  const auth = getNeonAuth();
  if (!auth) return null;
  try {
    const { data } = await auth.getSession();
    const email = data?.user?.email;
    if (!email) return null;
    const steward = await prisma.stewardUser.findFirst({
      where: { email: { equals: email, mode: "insensitive" } },
    });
    if (!steward) return null;
    return { kind: "sso", email, name: steward.name };
  } catch {
    return null;
  }
}

export async function requireSteward() {
  const actor = await getStewardActor();
  if (!actor) throw new Error("STEWARD_UNAUTHORIZED");
  return actor;
}

export async function stewardSignOut() {
  const store = await cookies();
  store.delete(STEWARD_COOKIE);
}

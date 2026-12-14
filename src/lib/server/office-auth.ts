import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { OfficeRole } from "@/generated/prisma-node/enums";
import { prisma } from "@/lib/db";
import { getNeonAuth, isNeonAuthConfigured } from "@/lib/auth/server";

const OFFICE_COOKIE = "dc_office";
const OFFICE_TTL_SECONDS = 8 * 60 * 60;

export type OfficeActor = {
  kind: "demo" | "sso";
  role: OfficeRole;
  email: string;
  name: string;
};

export function isDemoOfficeRuntime() {
  return (
    process.env.NODE_ENV !== "production" ||
    process.env.DEMO_OTP_ENABLED === "true"
  );
}

function officeCode() {
  return (
    process.env.OFFICE_DEMO_CODE ??
    (isDemoOfficeRuntime() ? "p195-office" : null)
  );
}

function officeSecret() {
  return (
    process.env.OFFICE_COOKIE_SECRET ??
    (isDemoOfficeRuntime() ? "dev-office-cookie-secret" : null)
  );
}

function sign(tenantSlug: string) {
  const secret = officeSecret();
  if (!secret) return null;
  return createHmac("sha256", secret).update(tenantSlug).digest("base64url");
}

function sameSignature(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function officeSignIn(tenantSlug: string, code: string) {
  if (!isDemoOfficeRuntime()) {
    return {
      ok: false as const,
      error: isNeonAuthConfigured() ? "USE_SSO" : "OFFICE_SSO_NOT_CONFIGURED",
    };
  }

  const expected = officeCode();
  const signature = sign(tenantSlug);
  if (!expected || !signature) {
    return { ok: false as const, error: "OFFICE_ACCESS_NOT_CONFIGURED" };
  }
  if (code.trim() !== expected) {
    return { ok: false as const, error: "INVALID_CODE" };
  }

  const store = await cookies();
  store.set(OFFICE_COOKIE, `${tenantSlug}.${signature}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && !isDemoOfficeRuntime(),
    path: "/",
    maxAge: OFFICE_TTL_SECONDS,
  });

  return { ok: true as const };
}

export async function hasOfficeAccess(tenantSlug: string) {
  const store = await cookies();
  const value = store.get(OFFICE_COOKIE)?.value;
  if (!value) return false;
  const [cookieTenant, signature] = value.split(".");
  if (!cookieTenant || !signature || cookieTenant !== tenantSlug) return false;
  const expected = sign(tenantSlug);
  if (!expected) return false;
  return sameSignature(signature, expected);
}

export async function getOfficeActor(
  tenantSlug: string,
): Promise<OfficeActor | null> {
  if (isDemoOfficeRuntime() && (await hasOfficeAccess(tenantSlug))) {
    return {
      kind: "demo",
      role: "ADMIN",
      email: "demo-office@local",
      name: "Demo office",
    };
  }

  const auth = getNeonAuth();
  if (!auth) return null;

  try {
    const { data } = await auth.getSession();
    const email = data?.user?.email;
    if (!email) return null;

    const tenant = await prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    if (!tenant) return null;

    const officeUser = await prisma.officeUser.findFirst({
      where: {
        tenantId: tenant.id,
        email: { equals: email, mode: "insensitive" },
      },
    });
    if (!officeUser) return null;

    return {
      kind: "sso",
      role: officeUser.role,
      email,
      name: officeUser.name,
    };
  } catch {
    return null;
  }
}

export async function requireOfficeActor(
  tenantSlug: string,
  allowedRoles: OfficeRole[] = ["ADMIN", "MODERATOR", "RESPONDER"],
) {
  const actor = await getOfficeActor(tenantSlug);
  if (!actor) throw new Error("OFFICE_UNAUTHORIZED");
  if (!allowedRoles.includes(actor.role)) {
    throw new Error("OFFICE_FORBIDDEN");
  }
  return actor;
}

export async function officeSignOut() {
  const store = await cookies();
  store.delete(OFFICE_COOKIE);
}

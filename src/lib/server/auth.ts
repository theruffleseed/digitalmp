import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { encryptPhone } from "@/lib/server/phone-crypto";

const SESSION_COOKIE = "dc_session";
const SESSION_DAYS = 30;
const OTP_MINUTES = 10;
const MAX_OTP_ATTEMPTS = 5;

export function normalizePhone(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 9 || digits.length > 15) return null;
  return digits;
}

export function hashPhone(phone: string): string {
  return createHash("sha256").update(`phone:${phone}`).digest("hex");
}

function hashOtp(phoneHash: string, code: string): string {
  return createHash("sha256").update(`otp:${phoneHash}:${code}`).digest("hex");
}

function hashToken(token: string): string {
  return createHash("sha256").update(`session:${token}`).digest("hex");
}

export function isDemoOtpEnabled(): boolean {
  return (
    process.env.DEMO_OTP_ENABLED === "true" ||
    process.env.NODE_ENV !== "production"
  );
}

function demoOtpCode(): string {
  return process.env.DEMO_OTP_CODE ?? "123456";
}

export async function requestOtp(phone: string) {
  const normalized = normalizePhone(phone);
  if (!normalized) {
    return { ok: false as const, error: "INVALID_PHONE" };
  }

  const demo = isDemoOtpEnabled();
  if (!demo && !process.env.SMS_PROVIDER) {
    return { ok: false as const, error: "SMS_NOT_CONFIGURED" };
  }

  const phoneHash = hashPhone(normalized);
  const code = demo
    ? demoOtpCode()
    : String(Math.floor(100000 + Math.random() * 900000));

  await prisma.otpChallenge.updateMany({
    where: { phoneHash, consumedAt: null },
    data: { consumedAt: new Date() },
  });

  const challenge = await prisma.otpChallenge.create({
    data: {
      phoneHash,
      codeHash: hashOtp(phoneHash, code),
      expiresAt: new Date(Date.now() + OTP_MINUTES * 60 * 1000),
    },
  });

  return {
    ok: true as const,
    demoCode: demo ? code : undefined,
    expiresAt: challenge.expiresAt.toISOString(),
  };
}

async function verifyOtp(phone: string, code: string) {
  const normalized = normalizePhone(phone);
  if (!normalized) return null;
  const phoneHash = hashPhone(normalized);
  const challenge = await prisma.otpChallenge.findFirst({
    where: {
      phoneHash,
      consumedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: "desc" },
  });

  if (!challenge || challenge.attempts >= MAX_OTP_ATTEMPTS) return null;

  if (challenge.codeHash !== hashOtp(phoneHash, code)) {
    await prisma.otpChallenge.update({
      where: { id: challenge.id },
      data: { attempts: { increment: 1 } },
    });
    return null;
  }

  await prisma.otpChallenge.update({
    where: { id: challenge.id },
    data: { consumedAt: new Date() },
  });

  return { phoneHash, phone: normalized };
}

async function createSession(residentId: string) {
  const token = randomBytes(32).toString("base64url");
  await prisma.session.create({
    data: {
      tokenHash: hashToken(token),
      residentId,
      expiresAt: new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000),
    },
  });

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && !isDemoOtpEnabled(),
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function getSessionResident() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { resident: true },
  });

  if (!session) return null;
  if (session.expiresAt.getTime() < Date.now()) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }

  return session.resident;
}

export async function resolveResident(
  tenantId: string,
  otp?: { phone: string; code: string },
) {
  const existing = await getSessionResident();
  if (existing) return existing;
  if (!otp) return null;

  const verified = await verifyOtp(otp.phone, otp.code);
  if (!verified) return null;

  const phoneEncrypted = await encryptPhone(verified.phone);
  const resident = await prisma.resident.upsert({
    where: { phoneHash: verified.phoneHash },
    update: {
      verifiedAt: new Date(),
      ...(phoneEncrypted ? { phoneEncrypted } : {}),
    },
    create: {
      phoneHash: verified.phoneHash,
      primaryTenantId: tenantId,
      verifiedAt: new Date(),
      ...(phoneEncrypted ? { phoneEncrypted } : {}),
    },
  });

  await createSession(resident.id);
  return resident;
}

export async function signOutResident() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.session
      .delete({ where: { tokenHash: hashToken(token) } })
      .catch(() => {});
  }
  store.delete(SESSION_COOKIE);
}

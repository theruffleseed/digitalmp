import { prisma } from "@/lib/db";
import type { ApplicationStatus, TenantLevel } from "@/generated/prisma-node/enums";

export async function createApplication(input: {
  officeName: string;
  contactName: string;
  email: string;
  phone: string;
  area: string;
  level: TenantLevel;
  party: string;
  message: string;
}) {
  const officeName = input.officeName.trim();
  const contactName = input.contactName.trim();
  const email = input.email.trim().toLowerCase();
  const phone = input.phone.trim();
  const area = input.area.trim();

  if (!officeName || !contactName || !area) {
    return { ok: false as const, error: "REQUIRED_FIELDS" };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false as const, error: "INVALID_EMAIL" };
  }
  if (phone.replace(/\D/g, "").length < 9) {
    return { ok: false as const, error: "INVALID_PHONE" };
  }
  if (input.level !== "PARLIAMENT" && input.level !== "DUN") {
    return { ok: false as const, error: "INVALID_LEVEL" };
  }

  const application = await prisma.tenantApplication.create({
    data: {
      officeName,
      contactName,
      email,
      phone,
      area,
      level: input.level,
      party: input.party.trim() || null,
      message: input.message.trim() || null,
    },
  });

  return { ok: true as const, id: application.id };
}

export async function listApplications(status?: ApplicationStatus) {
  return prisma.tenantApplication.findMany({
    where: status ? { status } : {},
    orderBy: { createdAt: "asc" },
  });
}

export async function reviewApplication(
  applicationId: string,
  decision: "APPROVED" | "REJECTED",
  note: string,
  reviewer: string,
) {
  const application = await prisma.tenantApplication.findUnique({
    where: { id: applicationId },
  });
  if (!application) return { ok: false as const, error: "NOT_FOUND" };

  await prisma.tenantApplication.update({
    where: { id: applicationId },
    data: {
      status: decision,
      reviewedAt: new Date(),
      reviewedBy: reviewer,
      reviewNote: note.trim() || null,
    },
  });

  return { ok: true as const };
}

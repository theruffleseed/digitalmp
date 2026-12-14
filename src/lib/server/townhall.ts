import { prisma } from "@/lib/db";
import { getIssueById } from "@/lib/server/issues";

export async function setRsvp(
  tenantId: string,
  townhallId: string,
  residentId: string,
  attending: boolean,
) {
  const townhall = await prisma.townhall.findFirst({
    where: { id: townhallId, tenantId },
    select: { id: true, issueId: true },
  });
  if (!townhall) return { ok: false as const, error: "NOT_FOUND" };

  await prisma.$transaction(async (tx) => {
    await tx.townhallRsvp.upsert({
      where: {
        townhallId_residentId: { townhallId, residentId },
      },
      update: { attending },
      create: { townhallId, residentId, attending },
    });

    await tx.auditLog.create({
      data: {
        tenantId,
        actorType: "RESIDENT",
        actorId: residentId,
        action: attending ? "RSVP_ADDED" : "RSVP_REMOVED",
        targetType: "TOWNHALL",
        targetId: townhallId,
      },
    });
  });

  const issue = await getIssueById(tenantId, townhall.issueId, residentId);
  return { ok: true as const, issue };
}

export async function submitTownhallView(
  tenantId: string,
  townhallId: string,
  residentId: string,
  text: string,
) {
  const clean = text.trim();
  if (clean.length < 2) return { ok: false as const, error: "VIEW_REQUIRED" };

  const townhall = await prisma.townhall.findFirst({
    where: { id: townhallId, tenantId },
    select: { id: true, issueId: true },
  });
  if (!townhall) return { ok: false as const, error: "NOT_FOUND" };

  await prisma.$transaction(async (tx) => {
    const existing = await tx.townhallRsvp.findUnique({
      where: {
        townhallId_residentId: { townhallId, residentId },
      },
    });

    await tx.townhallRsvp.upsert({
      where: {
        townhallId_residentId: { townhallId, residentId },
      },
      update: { viewText: clean },
      create: {
        townhallId,
        residentId,
        attending: false,
        viewText: clean,
      },
    });

    const proposal = await tx.proposal.findFirst({
      where: { townhallId, residentId, text: clean },
    });
    if (!proposal) {
      await tx.proposal.create({
        data: { townhallId, residentId, text: clean },
      });
    }

    await tx.auditLog.create({
      data: {
        tenantId,
        actorType: "RESIDENT",
        actorId: residentId,
        action: existing ? "VIEW_UPDATED" : "VIEW_SUBMITTED",
        targetType: "TOWNHALL",
        targetId: townhallId,
      },
    });
  });

  const issue = await getIssueById(tenantId, townhall.issueId, residentId);
  return { ok: true as const, issue };
}

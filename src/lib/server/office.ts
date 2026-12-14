import { prisma } from "@/lib/db";
import {
  IssueStatus,
  ResponseStatus,
  TownhallStatus,
} from "@/generated/prisma-node/enums";
import { electionFreeze } from "@/lib/server/moderation";

const responseStatuses = [
  "RECEIVED",
  "CHECKING",
  "ACTION_BEING_TAKEN",
  "DONE",
  "CANNOT_BE_DONE",
] as const;

export async function getOfficeQueue(tenantId: string) {
  return prisma.issue.findMany({
    where: { tenantId },
    orderBy: { updatedAt: "desc" },
    include: {
      area: true,
      townhalls: { orderBy: { createdAt: "desc" }, take: 1 },
      responses: { orderBy: { publishedAt: "desc" }, take: 1 },
      _count: { select: { supports: true } },
    },
  });
}

export async function getOfficeIssue(tenantId: string, issueId: string) {
  return prisma.issue.findFirst({
    where: { id: issueId, tenantId },
    include: {
      area: true,
      reportedBy: {
        select: { id: true, locale: true, verifiedAt: true, createdAt: true },
      },
      townhalls: { orderBy: { createdAt: "desc" }, take: 1 },
      responses: {
        orderBy: { publishedAt: "desc" },
        take: 1,
        include: { replies: { orderBy: { publishedAt: "asc" } } },
      },
      resolutions: { orderBy: { agreedAt: "desc" }, take: 1 },
      _count: { select: { supports: true } },
    },
  });
}

export async function scheduleTownhall(
  tenantId: string,
  issueId: string,
  input: {
    date: string;
    timeLabel: string;
    venue: string;
    address: string;
    agenda: string;
  },
) {
  const issue = await prisma.issue.findFirst({
    where: { id: issueId, tenantId },
  });
  if (!issue) return { ok: false as const, error: "NOT_FOUND" };
  if ((await electionFreeze(tenantId)).active) {
    return { ok: false as const, error: "ELECTION_FREEZE" };
  }

  const date = new Date(`${input.date}T00:00:00+08:00`);
  if (Number.isNaN(date.getTime())) {
    return { ok: false as const, error: "INVALID_DATE" };
  }
  if (!input.venue.trim()) {
    return { ok: false as const, error: "VENUE_REQUIRED" };
  }

  await prisma.$transaction(async (tx) => {
    const existing = await tx.townhall.findFirst({
      where: { issueId },
      orderBy: { createdAt: "desc" },
    });

    if (existing) {
      await tx.townhall.update({
        where: { id: existing.id },
        data: {
          status: TownhallStatus.PLANNED,
          date,
          timeLabel: input.timeLabel.trim(),
          venue: input.venue.trim(),
          address: input.address.trim(),
          agenda: input.agenda.trim(),
        },
      });
    } else {
      await tx.townhall.create({
        data: {
          tenantId,
          issueId,
          status: TownhallStatus.PLANNED,
          date,
          timeLabel: input.timeLabel.trim(),
          venue: input.venue.trim(),
          address: input.address.trim(),
          agenda: input.agenda.trim(),
        },
      });
    }

    await tx.issue.update({
      where: { id: issueId },
      data: {
        status:
          issue.status === IssueStatus.ANSWERED
            ? issue.status
            : IssueStatus.TOWNHALL_SCHEDULED,
      },
    });

    if (issue.reportedById) {
      await tx.notification.create({
        data: {
          tenantId,
          residentId: issue.reportedById,
          issueId,
          channel: "WHATSAPP",
          template: "TOWNHALL_SCHEDULED",
        },
      });
    }

    await tx.auditLog.create({
      data: {
        tenantId,
        actorType: "OFFICE",
        action: "TOWNHALL_SCHEDULED",
        targetType: "ISSUE",
        targetId: issueId,
        metadata: { date: input.date, venue: input.venue },
      },
    });
  });

  return { ok: true as const };
}

export async function recordResolution(
  tenantId: string,
  issueId: string,
  input: { summary: string; owner: string; nextCheckAt: string },
) {
  const issue = await prisma.issue.findFirst({
    where: { id: issueId, tenantId },
  });
  if (!issue) return { ok: false as const, error: "NOT_FOUND" };
  if ((await electionFreeze(tenantId)).active) {
    return { ok: false as const, error: "ELECTION_FREEZE" };
  }
  if (input.summary.trim().length < 8) {
    return { ok: false as const, error: "SUMMARY_REQUIRED" };
  }

  const nextCheckAt = input.nextCheckAt
    ? new Date(`${input.nextCheckAt}T00:00:00+08:00`)
    : null;

  await prisma.$transaction(async (tx) => {
    const existing = await tx.resolution.findUnique({ where: { issueId } });
    if (existing) {
      await tx.resolution.update({
        where: { id: existing.id },
        data: {
          summary: input.summary.trim(),
          owner: input.owner.trim(),
          nextCheckAt,
        },
      });
    } else {
      await tx.resolution.create({
        data: {
          issueId,
          summary: input.summary.trim(),
          owner: input.owner.trim(),
          nextCheckAt,
        },
      });
    }

    await tx.issue.update({
      where: { id: issueId },
      data: {
        status:
          issue.status === IssueStatus.ANSWERED
            ? issue.status
            : IssueStatus.RESOLUTION_AGREED,
      },
    });

    if (issue.reportedById) {
      await tx.notification.create({
        data: {
          tenantId,
          residentId: issue.reportedById,
          issueId,
          channel: "WHATSAPP",
          template: "RESOLUTION_AGREED",
        },
      });
    }

    await tx.auditLog.create({
      data: {
        tenantId,
        actorType: "OFFICE",
        action: "RESOLUTION_RECORDED",
        targetType: "ISSUE",
        targetId: issueId,
      },
    });
  });

  return { ok: true as const };
}

export async function publishResponse(
  tenantId: string,
  issueId: string,
  input: {
    status: (typeof responseStatuses)[number];
    summary: string;
    agency: string;
    nextCheck: string;
  },
) {
  const [issue, tenant] = await Promise.all([
    prisma.issue.findFirst({ where: { id: issueId, tenantId } }),
    prisma.tenant.findUnique({ where: { id: tenantId } }),
  ]);
  if (!issue || !tenant) return { ok: false as const, error: "NOT_FOUND" };
  if ((await electionFreeze(tenantId)).active) {
    return { ok: false as const, error: "ELECTION_FREEZE" };
  }
  if (!responseStatuses.includes(input.status)) {
    return { ok: false as const, error: "INVALID_STATUS" };
  }
  if (input.summary.trim().length < 8) {
    return { ok: false as const, error: "SUMMARY_REQUIRED" };
  }

  await prisma.$transaction(async (tx) => {
    await tx.officeResponse.create({
      data: {
        tenantId,
        issueId,
        officeName: tenant.officeName,
        status: input.status as ResponseStatus,
        summary: input.summary.trim(),
        agency: input.agency.trim(),
        nextCheck: input.nextCheck.trim(),
        dueAt: new Date(
          Date.now() + tenant.responseWorkingDays * 24 * 60 * 60 * 1000,
        ),
      },
    });

    await tx.issue.update({
      where: { id: issueId },
      data: { status: IssueStatus.ANSWERED },
    });

    if (issue.reportedById) {
      await tx.notification.create({
        data: {
          tenantId,
          residentId: issue.reportedById,
          issueId,
          channel: "WHATSAPP",
          template: "RESPONSE_PUBLISHED",
        },
      });
    }

    await tx.auditLog.create({
      data: {
        tenantId,
        actorType: "OFFICE",
        action: "RESPONSE_PUBLISHED",
        targetType: "ISSUE",
        targetId: issueId,
        metadata: { status: input.status },
      },
    });
  });

  return { ok: true as const };
}

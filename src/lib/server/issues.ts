import { prisma } from "@/lib/db";
import type {
  Issue,
  IssueCategory,
  IssueStatus,
} from "@/lib/demo/issues";
import { electionFreeze } from "@/lib/server/moderation";

const categoryMap: Record<string, IssueCategory> = {
  ROAD: "road",
  DRAIN: "drain",
  LIGHT: "light",
  WASTE: "waste",
  SAFETY: "safety",
  OTHER: "other",
};

const categoryToDb = {
  road: "ROAD",
  drain: "DRAIN",
  light: "LIGHT",
  waste: "WASTE",
  safety: "SAFETY",
  other: "OTHER",
} as const;

const responseStatusLabel: Record<string, string> = {
  RECEIVED: "Received",
  CHECKING: "Checking",
  ACTION_BEING_TAKEN: "Action being taken",
  DONE: "Done",
  CANNOT_BE_DONE: "Cannot be done",
};

type IssueRecord = {
  id: string;
  tenantId: string;
  areaId: string;
  reportedById: string | null;
  title: string;
  description: string;
  category: string;
  status: string;
  threshold: number;
  supporterCount: number;
  createdAt: Date;
  hasPhoto: boolean;
  hasVoice: boolean;
  assisted: boolean;
  area: { name: string };
  tenant: {
    slug: string;
    electionFreezeStart: Date | null;
    electionFreezeEnd: Date | null;
  };
  townhalls: Array<{
    id: string;
    date: Date | null;
    timeLabel: string | null;
    venue: string | null;
    address: string | null;
    status: string;
    proposals: Array<{ text: string }>;
    rsvps: Array<{
      residentId: string;
      attending: boolean;
      viewText: string | null;
    }>;
  }>;
  responses: Array<{
    publishedAt: Date;
    status: string;
    summary: string;
    agency: string | null;
    nextCheck: string | null;
    replies: Array<{
      officeName: string;
      text: string;
      publishedAt: Date;
    }>;
  }>;
  resolutions?: Array<{
    summary: string;
    owner: string | null;
    agreedAt: Date;
    nextCheckAt: Date | null;
  }>;
  comments: Array<{
    id: string;
    body: string;
    residentId: string | null;
    resident: { displayName: string | null } | null;
    createdAt: Date;
  }>;
  supports?: Array<{ residentId: string }>;
};

export function formatLongDate(date: Date): string {
  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kuching",
  });
}

function toPublicStatus(status: string, hasResponse: boolean): IssueStatus {
  if (status === "COLLECTING") return "collecting";
  if (hasResponse || status === "ANSWERED" || status === "RESOLVED") {
    return "answered";
  }
  return "townhall_scheduled";
}

function mapIssue(record: IssueRecord, residentId?: string): Issue {
  const townhall = record.townhalls[0];
  const response = record.responses[0];
  const resolution = record.resolutions?.[0];
  const status = toPublicStatus(record.status, Boolean(response));
  const myRsvp = residentId
    ? townhall?.rsvps.find((rsvp) => rsvp.residentId === residentId)
    : undefined;
  const now = new Date();
  const frozen = Boolean(
    record.tenant.electionFreezeStart &&
      record.tenant.electionFreezeEnd &&
      now >= record.tenant.electionFreezeStart &&
      now <= record.tenant.electionFreezeEnd,
  );

  return {
    id: record.id,
    tenantSlug: record.tenant.slug,
    title: record.title,
    description: record.description,
    category: categoryMap[record.category] ?? "other",
    areaId: record.areaId,
    supporters: record.supporterCount,
    threshold: record.threshold,
    status,
    createdAt: record.createdAt.toISOString().slice(0, 10),
    hasPhoto: record.hasPhoto,
    hasVoice: record.hasVoice,
    assisted: record.assisted,
    frozen,
    reportedByMe: Boolean(residentId && record.reportedById === residentId),
    townhall: townhall
      ? {
          id: townhall.id,
          date: townhall.date
            ? formatLongDate(townhall.date)
            : "Date to be announced",
          time: townhall.timeLabel ?? "",
          venue: townhall.venue ?? "Venue to be announced",
          address: townhall.address ?? "",
          proposals: townhall.proposals.map((proposal) => proposal.text),
          myRsvp: Boolean(myRsvp?.attending),
          myView: myRsvp?.viewText ?? "",
          rsvpCount: townhall.rsvps.filter((rsvp) => rsvp.attending).length,
        }
      : undefined,
    resolution: resolution
      ? {
          summary: resolution.summary,
          owner: resolution.owner ?? "",
          agreedAt: formatLongDate(resolution.agreedAt),
          nextCheckAt: resolution.nextCheckAt
            ? formatLongDate(resolution.nextCheckAt)
            : "",
        }
      : undefined,
    comments: record.comments.map((comment) => ({
      id: comment.id,
      body: comment.body,
      author: comment.resident?.displayName ?? "",
      createdAt: formatLongDate(comment.createdAt),
      isMine: Boolean(residentId && comment.residentId === residentId),
    })),
    response: response
      ? {
          publishedAt: formatLongDate(response.publishedAt),
          status: responseStatusLabel[response.status] ?? response.status,
          summary: response.summary,
          agency: response.agency ?? "",
          nextCheck: response.nextCheck ?? "",
          replies: response.replies.map((reply) => ({
            officeName: reply.officeName,
            text: reply.text,
            publishedAt: formatLongDate(reply.publishedAt),
          })),
        }
      : undefined,
  };
}

function issueInclude(residentId?: string) {
  return {
    area: true,
    tenant: {
      select: {
        slug: true,
        electionFreezeStart: true,
        electionFreezeEnd: true,
      },
    },
    townhalls: {
      orderBy: { createdAt: "desc" as const },
      take: 1,
      include: {
        proposals: { orderBy: { createdAt: "asc" as const } },
        rsvps: {
          select: { residentId: true, attending: true, viewText: true },
        },
      },
    },
    responses: {
      orderBy: { publishedAt: "desc" as const },
      take: 1,
      include: { replies: { orderBy: { publishedAt: "asc" as const } } },
    },
    resolutions: { orderBy: { agreedAt: "desc" as const }, take: 1 },
    comments: {
      where: { moderationStatus: "VISIBLE" as const },
      orderBy: { createdAt: "asc" as const },
      include: { resident: { select: { displayName: true } } },
    },
    ...(residentId
      ? { supports: { where: { residentId }, select: { residentId: true } } }
      : {}),
  };
}

export async function listIssues(
  tenantId: string,
  residentId?: string,
): Promise<Issue[]> {
  const issues = await prisma.issue.findMany({
    where: { tenantId, moderationStatus: { not: "HIDDEN" } },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: issueInclude(residentId),
  });

  return issues.map((issue) =>
    mapIssue(issue as unknown as IssueRecord, residentId),
  );
}

export async function getIssueById(
  tenantId: string,
  issueId: string,
  residentId?: string,
): Promise<Issue | null> {
  const issue = await prisma.issue.findFirst({
    where: {
      id: issueId,
      tenantId,
      moderationStatus: { not: "HIDDEN" },
    },
    include: issueInclude(residentId),
  });

  return issue ? mapIssue(issue as unknown as IssueRecord, residentId) : null;
}

export async function getSupportedIssueIds(
  tenantId: string,
  residentId: string,
): Promise<string[]> {
  const supports = await prisma.support.findMany({
    where: { residentId, issue: { tenantId } },
    select: { issueId: true },
  });
  return supports.map((support) => support.issueId);
}

export async function createIssue(
  tenantId: string,
  residentId: string,
  input: {
    title: string;
    description: string;
    category: IssueCategory;
    areaId: string;
    hasPhoto: boolean;
    hasVoice: boolean;
  },
): Promise<Issue | null> {
  const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });
  if (!tenant) return null;

  const area = await prisma.area.findFirst({
    where: { tenantId, code: input.areaId },
  });
  if (!area) return null;

  const created = await prisma.$transaction(async (tx) => {
    const issue = await tx.issue.create({
      data: {
        tenantId,
        areaId: area.id,
        reportedById: residentId,
        title: input.title,
        description: input.description,
        category: categoryToDb[input.category],
        status: "COLLECTING",
        threshold: tenant.townhallThreshold,
        supporterCount: 1,
        hasPhoto: input.hasPhoto,
        hasVoice: input.hasVoice,
      },
    });

    await tx.support.create({
      data: { issueId: issue.id, residentId },
    });

    await tx.notification.create({
      data: {
        tenantId,
        residentId,
        issueId: issue.id,
        channel: "WHATSAPP",
        template: "ISSUE_RECEIVED",
      },
    });

    await tx.auditLog.create({
      data: {
        tenantId,
        actorType: "RESIDENT",
        actorId: residentId,
        action: "ISSUE_CREATED",
        targetType: "ISSUE",
        targetId: issue.id,
      },
    });

    return issue;
  });

  return getIssueById(tenantId, created.id, residentId);
}

export async function createAssistedIssue(
  tenantId: string,
  actor: string,
  input: {
    title: string;
    description: string;
    category: IssueCategory;
    areaId: string;
  },
) {
  const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });
  if (!tenant) return { ok: false as const, error: "TENANT_NOT_FOUND" };

  const area = await prisma.area.findFirst({
    where: { tenantId, code: input.areaId },
  });
  if (!area) return { ok: false as const, error: "AREA_NOT_FOUND" };
  if (input.description.trim().length < 8) {
    return { ok: false as const, error: "DESCRIPTION_REQUIRED" };
  }

  const created = await prisma.$transaction(async (tx) => {
    const issue = await tx.issue.create({
      data: {
        tenantId,
        areaId: area.id,
        reportedById: null,
        title: input.title.trim(),
        description: input.description.trim(),
        category: categoryToDb[input.category],
        status: "COLLECTING",
        threshold: tenant.townhallThreshold,
        supporterCount: 0,
        assisted: true,
        assistedBy: actor,
      },
    });
    await tx.auditLog.create({
      data: {
        tenantId,
        actorType: "OFFICE",
        actorId: actor,
        action: "ISSUE_CREATED_ASSISTED",
        targetType: "ISSUE",
        targetId: issue.id,
      },
    });
    return issue;
  });

  const issue = await getIssueById(tenantId, created.id);
  return { ok: true as const, issue };
}

export async function toggleSupport(
  tenantId: string,
  issueId: string,
  residentId: string,
) {
  const issue = await prisma.issue.findFirst({
    where: { id: issueId, tenantId },
  });
  if (!issue) return { ok: false as const, error: "NOT_FOUND" };

  const existing = await prisma.support.findUnique({
    where: { issueId_residentId: { issueId, residentId } },
  });

  if (!existing && issue.status !== "COLLECTING") {
    return { ok: false as const, error: "SUPPORT_CLOSED" };
  }

  const freeze = await electionFreeze(tenantId);

  const result = await prisma.$transaction(async (tx) => {
    if (existing) {
      await tx.support.delete({ where: { id: existing.id } });
      const supporterCount = Math.max(0, issue.supporterCount - 1);
      await tx.issue.update({
        where: { id: issue.id },
        data: { supporterCount },
      });
      await tx.auditLog.create({
        data: {
          tenantId,
          actorType: "RESIDENT",
          actorId: residentId,
          action: "SUPPORT_REMOVED",
          targetType: "ISSUE",
          targetId: issue.id,
        },
      });
      return { supported: false, reachedThreshold: false };
    }

    await tx.support.create({
      data: { issueId: issue.id, residentId },
    });

    const supporterCount = issue.supporterCount + 1;
    const reachedThreshold =
      supporterCount >= issue.threshold &&
      issue.status === "COLLECTING" &&
      !freeze.active;

    await tx.issue.update({
      where: { id: issue.id },
      data: {
        supporterCount,
        ...(reachedThreshold
          ? { status: "TOWNHALL_SCHEDULED" as const }
          : {}),
      },
    });

    if (reachedThreshold) {
      const townhall = await tx.townhall.findFirst({
        where: { issueId: issue.id },
      });
      if (!townhall) {
        await tx.townhall.create({
          data: {
            tenantId,
            issueId: issue.id,
            status: "PLANNED",
          },
        });
      }

      if (issue.reportedById) {
        await tx.notification.create({
          data: {
            tenantId,
            residentId: issue.reportedById,
            issueId: issue.id,
            channel: "WHATSAPP",
            template: "TOWNHALL_ACTIVATED",
          },
        });
      }
    }

    await tx.auditLog.create({
      data: {
        tenantId,
        actorType: "RESIDENT",
        actorId: residentId,
        action: "SUPPORT_ADDED",
        targetType: "ISSUE",
        targetId: issue.id,
      },
    });

    return { supported: true, reachedThreshold };
  });

  const updated = await getIssueById(tenantId, issueId, residentId);
  return { ok: true as const, ...result, issue: updated };
}

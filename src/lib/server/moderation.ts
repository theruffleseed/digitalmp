import { prisma } from "@/lib/db";
import type { FlagStatus } from "@/generated/prisma-node/enums";

export async function flagIssue(
  tenantId: string,
  issueId: string,
  residentId: string | null,
  reason: string,
  details: string,
) {
  const issue = await prisma.issue.findFirst({
    where: { id: issueId, tenantId },
  });
  if (!issue) return { ok: false as const, error: "NOT_FOUND" };

  const cleanReason = reason.trim();
  if (!cleanReason) return { ok: false as const, error: "REASON_REQUIRED" };

  await prisma.$transaction(async (tx) => {
    await tx.issueFlag.create({
      data: {
        tenantId,
        issueId,
        residentId,
        reason: cleanReason,
        details: details.trim() || null,
      },
    });
    await tx.auditLog.create({
      data: {
        tenantId,
        actorType: residentId ? "RESIDENT" : "ANONYMOUS",
        actorId: residentId ?? undefined,
        action: "ISSUE_FLAGGED",
        targetType: "ISSUE",
        targetId: issueId,
        metadata: { reason: cleanReason },
      },
    });
  });

  return { ok: true as const };
}

export async function listModerationQueue(tenantId: string) {
  const [flags, issues, appeals, commentFlags, hiddenComments] =
    await Promise.all([
    prisma.issueFlag.findMany({
      where: { tenantId, status: "PENDING" },
      orderBy: { createdAt: "asc" },
      include: {
        issue: { select: { id: true, title: true, moderationStatus: true } },
        resident: { select: { id: true, displayName: true } },
      },
    }),
    prisma.issue.findMany({
      where: {
        tenantId,
        moderationStatus: { in: ["UNDER_REVIEW", "HIDDEN"] },
      },
      orderBy: { moderatedAt: "desc" },
      select: {
        id: true,
        title: true,
        moderationStatus: true,
        moderationNote: true,
        moderatedAt: true,
      },
    }),
    prisma.appeal.findMany({
      where: { tenantId, status: "PENDING" },
      orderBy: { createdAt: "asc" },
      include: {
        issue: { select: { id: true, title: true } },
      },
    }),
    prisma.commentFlag.findMany({
      where: { tenantId, status: "PENDING" },
      orderBy: { createdAt: "asc" },
      include: {
        comment: {
          select: {
            id: true,
            body: true,
            moderationStatus: true,
            issue: { select: { id: true, title: true } },
          },
        },
        resident: { select: { displayName: true } },
      },
    }),
    prisma.comment.findMany({
      where: { tenantId, moderationStatus: "HIDDEN" },
      orderBy: { moderatedAt: "desc" },
      take: 20,
      include: { issue: { select: { id: true, title: true } } },
    }),
  ]);

  return { flags, issues, appeals, commentFlags, hiddenComments };
}

export async function moderateComment(
  tenantId: string,
  commentId: string,
  decision: "HIDE" | "RESTORE",
  note: string,
  actor: string,
) {
  const comment = await prisma.comment.findFirst({
    where: { id: commentId, tenantId },
  });
  if (!comment) return { ok: false as const, error: "NOT_FOUND" };

  const hide = decision === "HIDE";
  await prisma.$transaction(async (tx) => {
    await tx.comment.update({
      where: { id: commentId },
      data: {
        moderationStatus: hide ? "HIDDEN" : "VISIBLE",
        moderationNote: note.trim() || null,
        moderatedAt: new Date(),
      },
    });
    await tx.commentFlag.updateMany({
      where: { commentId, status: "PENDING" },
      data: {
        status: hide ? "UPHELD" : "DISMISSED",
        resolvedAt: new Date(),
        resolvedBy: actor,
        resolutionNote: note.trim() || null,
      },
    });
    await tx.auditLog.create({
      data: {
        tenantId,
        actorType: "OFFICE",
        actorId: actor,
        action: hide ? "COMMENT_HIDDEN" : "COMMENT_RESTORED",
        targetType: "COMMENT",
        targetId: commentId,
      },
    });
  });

  return { ok: true as const };
}

export async function moderateIssue(
  tenantId: string,
  issueId: string,
  decision: "HIDE" | "RESTORE",
  note: string,
  actor: string,
) {
  const issue = await prisma.issue.findFirst({
    where: { id: issueId, tenantId },
  });
  if (!issue) return { ok: false as const, error: "NOT_FOUND" };

  const hide = decision === "HIDE";
  const flagStatus: FlagStatus = hide ? "UPHELD" : "DISMISSED";

  await prisma.$transaction(async (tx) => {
    await tx.issue.update({
      where: { id: issueId },
      data: {
        moderationStatus: hide ? "HIDDEN" : "VISIBLE",
        moderationNote: note.trim() || null,
        moderatedAt: new Date(),
      },
    });

    await tx.issueFlag.updateMany({
      where: { issueId, status: "PENDING" },
      data: {
        status: flagStatus,
        resolvedAt: new Date(),
        resolvedBy: actor,
        resolutionNote: note.trim() || null,
      },
    });

    await tx.auditLog.create({
      data: {
        tenantId,
        actorType: "OFFICE",
        actorId: actor,
        action: hide ? "ISSUE_HIDDEN" : "ISSUE_RESTORED",
        targetType: "ISSUE",
        targetId: issueId,
        metadata: { note: note.trim() },
      },
    });

    if (hide && issue.reportedById) {
      await tx.notification.create({
        data: {
          tenantId,
          residentId: issue.reportedById,
          issueId,
          channel: "WHATSAPP",
          template: "ISSUE_HIDDEN",
        },
      });
    }
  });

  return { ok: true as const };
}

export async function publishRightOfReply(
  tenantId: string,
  issueId: string,
  officeName: string,
  text: string,
  actor: string,
) {
  const cleanName = officeName.trim();
  const cleanText = text.trim();
  if (!cleanName || cleanText.length < 8) {
    return { ok: false as const, error: "INVALID_REPLY" };
  }

  const response = await prisma.officeResponse.findFirst({
    where: { issueId, tenantId },
    orderBy: { publishedAt: "desc" },
  });
  if (!response) {
    return { ok: false as const, error: "NO_RESPONSE" };
  }

  await prisma.$transaction(async (tx) => {
    await tx.rightOfReply.create({
      data: {
        responseId: response.id,
        officeName: cleanName,
        text: cleanText,
      },
    });

    await tx.auditLog.create({
      data: {
        tenantId,
        actorType: "OFFICE",
        actorId: actor,
        action: "RIGHT_OF_REPLY_PUBLISHED",
        targetType: "ISSUE",
        targetId: issueId,
        metadata: { officeName: cleanName },
      },
    });

    const issue = await tx.issue.findUnique({
      where: { id: issueId },
      select: { reportedById: true },
    });
    if (issue?.reportedById) {
      await tx.notification.create({
        data: {
          tenantId,
          residentId: issue.reportedById,
          issueId,
          channel: "WHATSAPP",
          template: "RIGHT_OF_REPLY",
        },
      });
    }
  });

  return { ok: true as const };
}

export async function submitAppeal(
  tenantId: string,
  issueId: string,
  submittedBy: string | null,
  reason: string,
) {
  const clean = reason.trim();
  if (clean.length < 8) return { ok: false as const, error: "REASON_REQUIRED" };

  const issue = await prisma.issue.findFirst({
    where: { id: issueId, tenantId },
  });
  if (!issue) return { ok: false as const, error: "NOT_FOUND" };

  const response = await prisma.officeResponse.findFirst({
    where: { issueId, tenantId },
    orderBy: { publishedAt: "desc" },
  });

  await prisma.$transaction(async (tx) => {
    await tx.appeal.create({
      data: {
        tenantId,
        issueId,
        responseId: response?.id,
        submittedBy,
        reason: clean,
      },
    });
    await tx.auditLog.create({
      data: {
        tenantId,
        actorType: submittedBy ? "RESIDENT" : "ANONYMOUS",
        actorId: submittedBy ?? undefined,
        action: "APPEAL_SUBMITTED",
        targetType: "ISSUE",
        targetId: issueId,
      },
    });
  });

  return { ok: true as const };
}

export async function resolveFlag(
  tenantId: string,
  flagId: string,
  decision: "UPHELD" | "DISMISSED",
  note: string,
  actor: string,
) {
  const flag = await prisma.issueFlag.findFirst({
    where: { id: flagId, tenantId },
  });
  if (!flag) return { ok: false as const, error: "NOT_FOUND" };

  await prisma.$transaction(async (tx) => {
    await tx.issueFlag.update({
      where: { id: flagId },
      data: {
        status: decision,
        resolvedAt: new Date(),
        resolvedBy: actor,
        resolutionNote: note.trim() || null,
      },
    });

    if (decision === "UPHELD") {
      await tx.issue.update({
        where: { id: flag.issueId },
        data: {
          moderationStatus: "HIDDEN",
          moderationNote: note.trim() || "Flag upheld",
          moderatedAt: new Date(),
        },
      });
    }

    await tx.auditLog.create({
      data: {
        tenantId,
        actorType: "STEWARD",
        actorId: actor,
        action: `FLAG_${decision}`,
        targetType: "ISSUE",
        targetId: flag.issueId,
        metadata: { flagId, note: note.trim() },
      },
    });
  });

  return { ok: true as const };
}

export async function resolveAppeal(
  tenantId: string,
  appealId: string,
  decision: "ACCEPTED" | "REJECTED",
  note: string,
  actor: string,
) {
  const appeal = await prisma.appeal.findFirst({
    where: { id: appealId, tenantId },
  });
  if (!appeal) return { ok: false as const, error: "NOT_FOUND" };

  await prisma.$transaction(async (tx) => {
    await tx.appeal.update({
      where: { id: appealId },
      data: {
        status: decision,
        resolvedAt: new Date(),
        resolvedBy: actor,
        resolutionNote: note.trim() || null,
      },
    });

    if (decision === "ACCEPTED" && appeal.issueId) {
      await tx.issue.update({
        where: { id: appeal.issueId },
        data: {
          moderationStatus: "VISIBLE",
          moderationNote: note.trim() || "Appeal accepted",
          moderatedAt: new Date(),
        },
      });
    }

    await tx.auditLog.create({
      data: {
        tenantId,
        actorType: "STEWARD",
        actorId: actor,
        action: `APPEAL_${decision}`,
        targetType: "ISSUE",
        targetId: appeal.issueId ?? "",
        metadata: { appealId, note: note.trim() },
      },
    });
  });

  return { ok: true as const };
}

export async function electionFreeze(tenantId: string) {
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    select: { electionFreezeStart: true, electionFreezeEnd: true },
  });
  if (!tenant?.electionFreezeStart || !tenant.electionFreezeEnd) {
    return { active: false as const, start: null, end: null };
  }
  const now = new Date();
  return {
    active:
      now >= tenant.electionFreezeStart && now <= tenant.electionFreezeEnd,
    start: tenant.electionFreezeStart,
    end: tenant.electionFreezeEnd,
  };
}

export async function setElectionFreeze(
  tenantId: string,
  start: string,
  end: string,
  actor: string,
) {
  const startDate = start ? new Date(`${start}T00:00:00+08:00`) : null;
  const endDate = end ? new Date(`${end}T23:59:59+08:00`) : null;
  if (start && Number.isNaN(startDate?.getTime())) {
    return { ok: false as const, error: "INVALID_START" };
  }
  if (end && Number.isNaN(endDate?.getTime())) {
    return { ok: false as const, error: "INVALID_END" };
  }

  await prisma.$transaction(async (tx) => {
    await tx.tenant.update({
      where: { id: tenantId },
      data: {
        electionFreezeStart: startDate,
        electionFreezeEnd: endDate,
      },
    });
    await tx.auditLog.create({
      data: {
        tenantId,
        actorType: "OFFICE",
        actorId: actor,
        action: "ELECTION_FREEZE_UPDATED",
        targetType: "TENANT",
        targetId: tenantId,
        metadata: { start: start || null, end: end || null },
      },
    });
  });

  return { ok: true as const };
}

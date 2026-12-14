import { prisma } from "@/lib/db";

export async function createComment(
  tenantId: string,
  issueId: string,
  residentId: string | null,
  body: string,
) {
  const clean = body.trim();
  if (clean.length < 2) return { ok: false as const, error: "COMMENT_REQUIRED" };
  if (clean.length > 600) return { ok: false as const, error: "COMMENT_TOO_LONG" };

  const issue = await prisma.issue.findFirst({
    where: { id: issueId, tenantId, moderationStatus: { not: "HIDDEN" } },
  });
  if (!issue) return { ok: false as const, error: "NOT_FOUND" };

  const comment = await prisma.$transaction(async (tx) => {
    const created = await tx.comment.create({
      data: { tenantId, issueId, residentId, body: clean },
    });
    await tx.auditLog.create({
      data: {
        tenantId,
        actorType: residentId ? "RESIDENT" : "ANONYMOUS",
        actorId: residentId ?? undefined,
        action: "COMMENT_CREATED",
        targetType: "COMMENT",
        targetId: created.id,
      },
    });
    return created;
  });

  return { ok: true as const, id: comment.id };
}

export async function flagComment(
  tenantId: string,
  commentId: string,
  residentId: string | null,
  reason: string,
) {
  const clean = reason.trim();
  if (!clean) return { ok: false as const, error: "REASON_REQUIRED" };

  const comment = await prisma.comment.findFirst({
    where: { id: commentId, tenantId },
  });
  if (!comment) return { ok: false as const, error: "NOT_FOUND" };

  await prisma.$transaction(async (tx) => {
    await tx.commentFlag.create({
      data: {
        tenantId,
        commentId,
        residentId,
        reason: clean,
      },
    });
    await tx.auditLog.create({
      data: {
        tenantId,
        actorType: residentId ? "RESIDENT" : "ANONYMOUS",
        actorId: residentId ?? undefined,
        action: "COMMENT_FLAGGED",
        targetType: "COMMENT",
        targetId: commentId,
        metadata: { reason: clean },
      },
    });
  });

  return { ok: true as const };
}

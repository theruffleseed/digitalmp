"use server";

import { revalidatePath } from "next/cache";
import type { IssueCategory } from "@/lib/demo/issues";
import {
  getSessionResident,
  requestOtp,
  resolveResident,
  signOutResident,
} from "@/lib/server/auth";
import { markNotificationRead } from "@/lib/server/notifications";
import { flagIssue, submitAppeal } from "@/lib/server/moderation";
import { createComment, flagComment } from "@/lib/server/comments";
import {
  createIssue,
  getIssueById,
  toggleSupport,
} from "@/lib/server/issues";
import { getTenantRecord } from "@/lib/server/tenant";
import { setRsvp, submitTownhallView } from "@/lib/server/townhall";

export async function requestOtpAction(phone: string) {
  return requestOtp(phone);
}

export async function submitReportAction(input: {
  tenantSlug: string;
  report: {
    title: string;
    description: string;
    category: IssueCategory;
    areaId: string;
    hasPhoto: boolean;
    hasVoice: boolean;
  };
  phone: string;
  code: string;
}) {
  const tenant = await getTenantRecord(input.tenantSlug);
  if (!tenant) return { ok: false as const, error: "TENANT_NOT_FOUND" };

  const resident = await resolveResident(tenant.id, {
    phone: input.phone,
    code: input.code,
  });
  if (!resident) return { ok: false as const, error: "INVALID_CODE" };

  const issue = await createIssue(tenant.id, resident.id, input.report);
  if (!issue) return { ok: false as const, error: "CREATE_FAILED" };

  revalidatePath(`/${tenant.slug}`, "layout");
  revalidatePath(`/${tenant.slug}/issues`);
  revalidatePath(`/${tenant.slug}/my`);
  return { ok: true as const, issue };
}

export async function toggleSupportAction(input: {
  tenantSlug: string;
  issueId: string;
  phone?: string;
  code?: string;
}) {
  const tenant = await getTenantRecord(input.tenantSlug);
  if (!tenant) return { ok: false as const, error: "TENANT_NOT_FOUND" };

  const resident = await resolveResident(
    tenant.id,
    input.phone && input.code
      ? { phone: input.phone, code: input.code }
      : undefined,
  );
  if (!resident) return { ok: false as const, error: "AUTH_REQUIRED" };

  const result = await toggleSupport(tenant.id, input.issueId, resident.id);
  if (!result.ok) return result;

  revalidatePath(`/${tenant.slug}`, "layout");
  revalidatePath(`/${tenant.slug}/issues`);
  revalidatePath(`/${tenant.slug}/issues/${input.issueId}`);
  revalidatePath(`/${tenant.slug}/my`);
  return result;
}

export async function rsvpTownhallAction(input: {
  tenantSlug: string;
  townhallId: string;
  attending: boolean;
  phone?: string;
  code?: string;
}) {
  const tenant = await getTenantRecord(input.tenantSlug);
  if (!tenant) return { ok: false as const, error: "TENANT_NOT_FOUND" };

  const resident = await resolveResident(
    tenant.id,
    input.phone && input.code
      ? { phone: input.phone, code: input.code }
      : undefined,
  );
  if (!resident) return { ok: false as const, error: "AUTH_REQUIRED" };

  const result = await setRsvp(
    tenant.id,
    input.townhallId,
    resident.id,
    input.attending,
  );
  if (!result.ok) return result;

  revalidatePath(`/${tenant.slug}`, "layout");
  revalidatePath(`/${tenant.slug}/issues`);
  if (result.issue) {
    revalidatePath(`/${tenant.slug}/issues/${result.issue.id}`);
  }
  return result;
}

export async function submitTownhallViewAction(input: {
  tenantSlug: string;
  townhallId: string;
  viewText: string;
  phone?: string;
  code?: string;
}) {
  const tenant = await getTenantRecord(input.tenantSlug);
  if (!tenant) return { ok: false as const, error: "TENANT_NOT_FOUND" };

  const resident = await resolveResident(
    tenant.id,
    input.phone && input.code
      ? { phone: input.phone, code: input.code }
      : undefined,
  );
  if (!resident) return { ok: false as const, error: "AUTH_REQUIRED" };

  const result = await submitTownhallView(
    tenant.id,
    input.townhallId,
    resident.id,
    input.viewText,
  );
  if (!result.ok) return result;

  revalidatePath(`/${tenant.slug}`, "layout");
  revalidatePath(`/${tenant.slug}/issues`);
  if (result.issue) {
    revalidatePath(`/${tenant.slug}/issues/${result.issue.id}`);
  }
  return result;
}

export async function markNotificationReadAction(input: {
  tenantSlug: string;
  notificationId: string;
}) {
  const tenant = await getTenantRecord(input.tenantSlug);
  if (!tenant) return { ok: false as const, error: "TENANT_NOT_FOUND" };

  const resident = await getSessionResident();
  if (!resident) return { ok: false as const, error: "AUTH_REQUIRED" };

  const updated = await markNotificationRead(
    tenant.id,
    resident.id,
    input.notificationId,
  );
  if (!updated) return { ok: false as const, error: "NOT_FOUND" };

  revalidatePath(`/${tenant.slug}/my`);
  return { ok: true as const };
}

export async function flagIssueAction(input: {
  tenantSlug: string;
  issueId: string;
  reason: string;
  details: string;
}) {
  const tenant = await getTenantRecord(input.tenantSlug);
  if (!tenant) return { ok: false as const, error: "TENANT_NOT_FOUND" };

  const resident = await getSessionResident();
  const result = await flagIssue(
    tenant.id,
    input.issueId,
    resident?.id ?? null,
    input.reason,
    input.details,
  );
  if (!result.ok) return result;

  return result;
}

export async function submitAppealAction(input: {
  tenantSlug: string;
  issueId: string;
  reason: string;
}) {
  const tenant = await getTenantRecord(input.tenantSlug);
  if (!tenant) return { ok: false as const, error: "TENANT_NOT_FOUND" };

  const resident = await getSessionResident();
  const result = await submitAppeal(
    tenant.id,
    input.issueId,
    resident?.id ?? null,
    input.reason,
  );
  if (!result.ok) return result;

  return result;
}

export async function submitCommentAction(input: {
  tenantSlug: string;
  issueId: string;
  body: string;
  phone?: string;
  code?: string;
}) {
  const tenant = await getTenantRecord(input.tenantSlug);
  if (!tenant) return { ok: false as const, error: "TENANT_NOT_FOUND" };

  const resident = await resolveResident(
    tenant.id,
    input.phone && input.code
      ? { phone: input.phone, code: input.code }
      : undefined,
  );
  if (!resident) return { ok: false as const, error: "AUTH_REQUIRED" };

  const result = await createComment(
    tenant.id,
    input.issueId,
    resident.id,
    input.body,
  );
  if (!result.ok) return result;

  const issue = await getIssueById(tenant.id, input.issueId, resident.id);
  revalidatePath(`/${tenant.slug}/issues/${input.issueId}`);
  return { ok: true as const, issue };
}

export async function flagCommentAction(input: {
  tenantSlug: string;
  commentId: string;
  reason: string;
  phone?: string;
  code?: string;
}) {
  const tenant = await getTenantRecord(input.tenantSlug);
  if (!tenant) return { ok: false as const, error: "TENANT_NOT_FOUND" };

  const resident = await getSessionResident();
  const result = await flagComment(
    tenant.id,
    input.commentId,
    resident?.id ?? null,
    input.reason,
  );
  if (!result.ok) return result;

  revalidatePath(`/office/${tenant.slug}/moderation`);
  revalidatePath("/steward");
  return result;
}

export async function signOutAction() {
  await signOutResident();
  revalidatePath("/", "layout");
  return { ok: true as const };
}

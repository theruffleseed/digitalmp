"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  officeSignIn,
  officeSignOut,
  requireOfficeActor,
} from "@/lib/server/office-auth";
import {
  publishResponse,
  recordResolution,
  scheduleTownhall,
} from "@/lib/server/office";
import {
  markNotificationSent,
  processNotifications,
  sendOneNotification,
} from "@/lib/server/notifications";
import type { IssueCategory } from "@/lib/demo/issues";
import { createAssistedIssue } from "@/lib/server/issues";
import {
  moderateComment,
  moderateIssue,
  publishRightOfReply,
  setElectionFreeze,
} from "@/lib/server/moderation";
import { getTenantRecord } from "@/lib/server/tenant";

export async function officeSignInAction(
  tenantSlug: string,
  formData: FormData,
) {
  const result = await officeSignIn(tenantSlug, String(formData.get("code") ?? ""));
  if (!result.ok) {
    redirect(`/office/${tenantSlug}?error=1`);
  }
  revalidatePath(`/office/${tenantSlug}`);
  redirect(`/office/${tenantSlug}`);
}

export async function officeSignOutAction(tenantSlug: string) {
  await officeSignOut();
  revalidatePath(`/office/${tenantSlug}`);
  redirect(`/office/${tenantSlug}`);
}

export async function officeCreateAssistedReportAction(
  tenantSlug: string,
  formData: FormData,
) {
  const actor = await requireOfficeActor(tenantSlug, ["ADMIN", "RESPONDER"]);
  const tenant = await getTenantRecord(tenantSlug);
  if (!tenant) redirect(`/office/${tenantSlug}`);

  if (formData.get("consent") !== "on") {
    redirect(`/office/${tenantSlug}/assisted?error=CONSENT`);
  }

  const categoryValue = String(formData.get("category") ?? "other");
  const categories: IssueCategory[] = [
    "road",
    "drain",
    "light",
    "waste",
    "safety",
    "other",
  ];
  const category = categories.includes(categoryValue as IssueCategory)
    ? (categoryValue as IssueCategory)
    : "other";

  const result = await createAssistedIssue(tenant.id, actor.email, {
    title: String(formData.get("title") ?? "Assisted report"),
    description: String(formData.get("description") ?? ""),
    category,
    areaId: String(formData.get("areaId") ?? ""),
  });

  if (!result.ok) {
    redirect(`/office/${tenantSlug}/assisted?error=${result.error}`);
  }
  if (!result.issue) {
    redirect(`/office/${tenantSlug}/assisted?error=CREATE_FAILED`);
  }

  revalidatePath(`/office/${tenantSlug}`);
  revalidatePath(`/${tenantSlug}`, "layout");
  revalidatePath(`/${tenantSlug}/issues`);
  redirect(`/office/${tenantSlug}/issues/${result.issue.id}?saved=assisted`);
}

export async function officeCreateKioskReportAction(
  tenantSlug: string,
  input: {
    category: IssueCategory;
    areaId: string;
    title: string;
    description: string;
    consent: boolean;
  },
) {
  const actor = await requireOfficeActor(tenantSlug, ["ADMIN", "RESPONDER"]);
  const tenant = await getTenantRecord(tenantSlug);
  if (!tenant) return { ok: false as const, error: "TENANT_NOT_FOUND" };
  if (!input.consent) return { ok: false as const, error: "CONSENT_REQUIRED" };

  const result = await createAssistedIssue(tenant.id, actor.email, {
    category: input.category,
    areaId: input.areaId,
    title:
      input.title.trim() ||
      input.description.trim().slice(0, 80) ||
      "Assisted report",
    description: input.description,
  });

  if (!result.ok || !result.issue) {
    return { ok: false as const, error: result.ok ? "CREATE_FAILED" : result.error };
  }

  revalidatePath(`/office/${tenantSlug}`);
  revalidatePath(`/${tenantSlug}`, "layout");
  revalidatePath(`/${tenantSlug}/issues`);
  return {
    ok: true as const,
    issueId: result.issue.id,
    title: result.issue.title,
  };
}

export async function officeModerateIssueAction(
  tenantSlug: string,
  issueId: string,
  decision: "HIDE" | "RESTORE",
  note: string,
) {
  const actor = await requireOfficeActor(tenantSlug, ["ADMIN", "MODERATOR"]);
  const tenant = await getTenantRecord(tenantSlug);
  if (!tenant) redirect(`/office/${tenantSlug}`);

  await moderateIssue(tenant.id, issueId, decision, note, actor.email);
  revalidatePath(`/office/${tenantSlug}`);
  revalidatePath(`/office/${tenantSlug}/moderation`);
  revalidatePath(`/office/${tenantSlug}/issues/${issueId}`);
  revalidatePath(`/${tenantSlug}`, "layout");
  revalidatePath(`/${tenantSlug}/issues`);
  revalidatePath(`/${tenantSlug}/issues/${issueId}`);
}

export async function officeSendNotificationAction(
  tenantSlug: string,
  notificationId: string,
) {
  await requireOfficeActor(tenantSlug, ["ADMIN", "RESPONDER"]);
  const tenant = await getTenantRecord(tenantSlug);
  if (!tenant) redirect(`/office/${tenantSlug}`);

  const result = await sendOneNotification(tenant.id, notificationId);
  revalidatePath(`/office/${tenantSlug}`);
  revalidatePath(`/office/${tenantSlug}/notifications`);

  redirect(
    result.ok
      ? `/office/${tenantSlug}/notifications?sent=1`
      : `/office/${tenantSlug}/notifications?error=${result.error}`,
  );
}

export async function officeSendAllNotificationsAction(tenantSlug: string) {
  await requireOfficeActor(tenantSlug, ["ADMIN", "RESPONDER"]);
  const tenant = await getTenantRecord(tenantSlug);
  if (!tenant) redirect(`/office/${tenantSlug}`);

  const result = await processNotifications({
    tenantId: tenant.id,
    limit: 50,
  });
  revalidatePath(`/office/${tenantSlug}`);
  revalidatePath(`/office/${tenantSlug}/notifications`);

  redirect(
    `/office/${tenantSlug}/notifications?sent=${result.sent}&failed=${result.failed}`,
  );
}

export async function officeModerateIssueFormAction(
  tenantSlug: string,
  issueId: string,
  formData: FormData,
) {
  const actor = await requireOfficeActor(tenantSlug, ["ADMIN", "MODERATOR"]);
  const tenant = await getTenantRecord(tenantSlug);
  if (!tenant) redirect(`/office/${tenantSlug}`);

  const decision = formData.get("decision") === "HIDE" ? "HIDE" : "RESTORE";
  await moderateIssue(
    tenant.id,
    issueId,
    decision,
    String(formData.get("note") ?? ""),
    actor.email,
  );

  revalidatePath(`/office/${tenantSlug}`);
  revalidatePath(`/office/${tenantSlug}/moderation`);
  revalidatePath(`/office/${tenantSlug}/issues/${issueId}`);
  revalidatePath(`/${tenantSlug}`, "layout");
  revalidatePath(`/${tenantSlug}/issues`);
  revalidatePath(`/${tenantSlug}/issues/${issueId}`);
  redirect(`/office/${tenantSlug}/moderation?saved=1`);
}

export async function officeModerateCommentFormAction(
  tenantSlug: string,
  commentId: string,
  formData: FormData,
) {
  const actor = await requireOfficeActor(tenantSlug, ["ADMIN", "MODERATOR"]);
  const tenant = await getTenantRecord(tenantSlug);
  if (!tenant) redirect(`/office/${tenantSlug}`);

  const decision = formData.get("decision") === "HIDE" ? "HIDE" : "RESTORE";
  await moderateComment(
    tenant.id,
    commentId,
    decision,
    String(formData.get("note") ?? ""),
    actor.email,
  );

  revalidatePath(`/office/${tenantSlug}`);
  revalidatePath(`/office/${tenantSlug}/moderation`);
  revalidatePath(`/${tenantSlug}`, "layout");
  redirect(`/office/${tenantSlug}/moderation?saved=1`);
}

export async function officePublishRightOfReplyAction(
  tenantSlug: string,
  issueId: string,
  formData: FormData,
) {
  const actor = await requireOfficeActor(tenantSlug, ["ADMIN", "RESPONDER"]);
  const tenant = await getTenantRecord(tenantSlug);
  if (!tenant) redirect(`/office/${tenantSlug}`);

  const result = await publishRightOfReply(
    tenant.id,
    issueId,
    String(formData.get("officeName") ?? ""),
    String(formData.get("replyText") ?? ""),
    actor.email,
  );

  revalidatePath(`/office/${tenantSlug}/issues/${issueId}`);
  revalidatePath(`/${tenantSlug}/issues/${issueId}`);

  if (!result.ok) {
    redirect(`/office/${tenantSlug}/issues/${issueId}?error=${result.error}`);
  }
  redirect(`/office/${tenantSlug}/issues/${issueId}?saved=reply`);
}

export async function officeSetElectionFreezeAction(
  tenantSlug: string,
  formData: FormData,
) {
  const actor = await requireOfficeActor(tenantSlug, ["ADMIN"]);
  const tenant = await getTenantRecord(tenantSlug);
  if (!tenant) redirect(`/office/${tenantSlug}`);

  const result = await setElectionFreeze(
    tenant.id,
    String(formData.get("freezeStart") ?? ""),
    String(formData.get("freezeEnd") ?? ""),
    actor.email,
  );

  revalidatePath(`/office/${tenantSlug}`);
  revalidatePath(`/${tenantSlug}`, "layout");

  if (!result.ok) {
    redirect(`/office/${tenantSlug}?error=${result.error}`);
  }
  redirect(`/office/${tenantSlug}?saved=freeze`);
}

export async function officeScheduleTownhallAction(
  tenantSlug: string,
  issueId: string,
  formData: FormData,
) {
  await requireOfficeActor(tenantSlug, ["ADMIN", "RESPONDER"]);
  const tenant = await getTenantRecord(tenantSlug);
  if (!tenant) redirect(`/office/${tenantSlug}`);

  const result = await scheduleTownhall(tenant.id, issueId, {
    date: String(formData.get("date") ?? ""),
    timeLabel: String(formData.get("timeLabel") ?? ""),
    venue: String(formData.get("venue") ?? ""),
    address: String(formData.get("address") ?? ""),
    agenda: String(formData.get("agenda") ?? ""),
  });

  revalidatePath(`/office/${tenantSlug}`);
  revalidatePath(`/office/${tenantSlug}/issues/${issueId}`);
  revalidatePath(`/${tenantSlug}`, "layout");
  revalidatePath(`/${tenantSlug}/issues/${issueId}`);

  if (!result.ok) {
    redirect(`/office/${tenantSlug}/issues/${issueId}?error=${result.error}`);
  }
  redirect(`/office/${tenantSlug}/issues/${issueId}?saved=townhall`);
}

export async function officeMarkNotificationSentAction(
  tenantSlug: string,
  notificationId: string,
) {
  await requireOfficeActor(tenantSlug, ["ADMIN", "RESPONDER"]);
  const tenant = await getTenantRecord(tenantSlug);
  if (!tenant) redirect(`/office/${tenantSlug}`);

  await markNotificationSent(tenant.id, notificationId);
  revalidatePath(`/office/${tenantSlug}`);
  revalidatePath(`/office/${tenantSlug}/notifications`);
}

export async function officeRecordResolutionAction(
  tenantSlug: string,
  issueId: string,
  formData: FormData,
) {
  await requireOfficeActor(tenantSlug, ["ADMIN", "RESPONDER"]);
  const tenant = await getTenantRecord(tenantSlug);
  if (!tenant) redirect(`/office/${tenantSlug}`);

  const result = await recordResolution(tenant.id, issueId, {
    summary: String(formData.get("resolutionSummary") ?? ""),
    owner: String(formData.get("resolutionOwner") ?? ""),
    nextCheckAt: String(formData.get("resolutionNextCheck") ?? ""),
  });

  revalidatePath(`/office/${tenantSlug}`);
  revalidatePath(`/office/${tenantSlug}/issues/${issueId}`);
  revalidatePath(`/${tenantSlug}`, "layout");
  revalidatePath(`/${tenantSlug}/issues/${issueId}`);

  if (!result.ok) {
    redirect(`/office/${tenantSlug}/issues/${issueId}?error=${result.error}`);
  }
  redirect(`/office/${tenantSlug}/issues/${issueId}?saved=resolution`);
}

export async function officePublishResponseAction(
  tenantSlug: string,
  issueId: string,
  formData: FormData,
) {
  await requireOfficeActor(tenantSlug, ["ADMIN", "RESPONDER"]);
  const tenant = await getTenantRecord(tenantSlug);
  if (!tenant) redirect(`/office/${tenantSlug}`);

  const status = String(formData.get("status") ?? "");
  const result = await publishResponse(tenant.id, issueId, {
    status: status as
      | "RECEIVED"
      | "CHECKING"
      | "ACTION_BEING_TAKEN"
      | "DONE"
      | "CANNOT_BE_DONE",
    summary: String(formData.get("summary") ?? ""),
    agency: String(formData.get("agency") ?? ""),
    nextCheck: String(formData.get("nextCheck") ?? ""),
  });

  revalidatePath(`/office/${tenantSlug}`);
  revalidatePath(`/office/${tenantSlug}/issues/${issueId}`);
  revalidatePath(`/${tenantSlug}`, "layout");
  revalidatePath(`/${tenantSlug}/issues/${issueId}`);
  revalidatePath(`/${tenantSlug}/issues`);

  if (!result.ok) {
    redirect(`/office/${tenantSlug}/issues/${issueId}?error=${result.error}`);
  }
  redirect(`/office/${tenantSlug}/issues/${issueId}?saved=response`);
}

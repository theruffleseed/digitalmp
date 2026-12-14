"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  requireSteward,
  stewardSignIn,
  stewardSignOut,
} from "@/lib/server/steward-auth";
import { resolveAppeal, resolveFlag } from "@/lib/server/moderation";
import { reviewApplication } from "@/lib/server/applications";

export async function stewardSignInAction(formData: FormData) {
  const result = await stewardSignIn(String(formData.get("code") ?? ""));
  if (!result.ok) redirect("/steward?error=1");
  revalidatePath("/steward");
  redirect("/steward");
}

export async function stewardSignOutAction() {
  await stewardSignOut();
  revalidatePath("/steward");
  redirect("/steward");
}

export async function stewardResolveFlagFormAction(
  tenantId: string,
  flagId: string,
  formData: FormData,
) {
  const actor = await requireSteward();
  const decision =
    formData.get("decision") === "DISMISSED" ? "DISMISSED" : "UPHELD";
  await resolveFlag(
    tenantId,
    flagId,
    decision,
    String(formData.get("note") ?? ""),
    actor.email,
  );
  revalidatePath("/steward");
  revalidatePath("/", "layout");
}

export async function stewardResolveAppealFormAction(
  tenantId: string,
  appealId: string,
  formData: FormData,
) {
  const actor = await requireSteward();
  const decision =
    formData.get("decision") === "REJECTED" ? "REJECTED" : "ACCEPTED";
  await resolveAppeal(
    tenantId,
    appealId,
    decision,
    String(formData.get("note") ?? ""),
    actor.email,
  );
  revalidatePath("/steward");
  revalidatePath("/", "layout");
}

export async function stewardReviewApplicationFormAction(
  applicationId: string,
  formData: FormData,
) {
  const actor = await requireSteward();
  const decision =
    formData.get("decision") === "REJECTED" ? "REJECTED" : "APPROVED";
  await reviewApplication(
    applicationId,
    decision,
    String(formData.get("note") ?? ""),
    actor.email,
  );
  revalidatePath("/steward");
  revalidatePath("/adopt");
}

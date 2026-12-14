"use server";

import { revalidatePath } from "next/cache";
import type { TenantLevel } from "@/generated/prisma-node/enums";
import { createApplication } from "@/lib/server/applications";

export async function submitTenantApplicationAction(input: {
  officeName: string;
  contactName: string;
  email: string;
  phone: string;
  area: string;
  level: TenantLevel;
  party: string;
  message: string;
}) {
  const result = await createApplication(input);
  if (result.ok) {
    revalidatePath("/steward");
    revalidatePath("/adopt");
  }
  return result;
}

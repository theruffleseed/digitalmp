import type { TranslationKey } from "@/lib/i18n/dictionary";
import { translate } from "@/lib/i18n/dictionary";
import type { Locale } from "@/lib/tenants/types";

const templateKey: Record<string, TranslationKey> = {
  ISSUE_RECEIVED: "notif.issueReceived",
  TOWNHALL_ACTIVATED: "notif.townhallActivated",
  TOWNHALL_SCHEDULED: "notif.townhallScheduled",
  RESPONSE_PUBLISHED: "notif.responsePublished",
  RESOLUTION_AGREED: "notif.resolutionAgreed",
  ISSUE_HIDDEN: "notif.issueHidden",
  RIGHT_OF_REPLY: "notif.rightOfReply",
};

const templateLabel: Record<string, string> = {
  ISSUE_RECEIVED: "Report received",
  TOWNHALL_ACTIVATED: "Townhall activated",
  TOWNHALL_SCHEDULED: "Townhall scheduled",
  RESPONSE_PUBLISHED: "Response published",
  RESOLUTION_AGREED: "Resolution agreed",
  ISSUE_HIDDEN: "Issue hidden",
  RIGHT_OF_REPLY: "Right of reply",
};

export function notificationBody(
  template: string,
  locale: Locale,
  issueTitle: string,
) {
  const key = templateKey[template];
  if (!key) return template;
  return translate(locale, key, { issue: issueTitle });
}

export function notificationLabel(template: string) {
  return templateLabel[template] ?? template;
}

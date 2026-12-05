const emailList = process.env.PREVIEW_AUTH_EMAILS ?? "";

const allowedEmails = new Set(
  emailList
    .split(/[\s,;]+/)
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean),
);

export function isPreviewEmailAllowed(email: unknown): email is string {
  return typeof email === "string" && allowedEmails.has(email.trim().toLowerCase());
}

export function hasPreviewEmailAllowlist(): boolean {
  return allowedEmails.size > 0;
}

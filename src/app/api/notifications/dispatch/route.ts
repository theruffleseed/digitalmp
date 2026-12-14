import { processNotifications } from "@/lib/server/notifications";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const token = process.env.NOTIFICATION_DISPATCH_TOKEN;
  if (!token) {
    return Response.json(
      { message: "Notification dispatch is not configured." },
      { status: 503 },
    );
  }

  const header =
    request.headers.get("x-dispatch-token") ??
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (header !== token) {
    return Response.json({ message: "Unauthorized." }, { status: 401 });
  }

  const result = await processNotifications({ limit: 50 });
  return Response.json(result);
}

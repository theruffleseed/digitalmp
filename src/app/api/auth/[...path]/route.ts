import { hasPreviewEmailAllowlist, isPreviewEmailAllowed } from "@/lib/auth/access";
import { getNeonAuth } from "@/lib/auth/server";

type AuthContext = { params: Promise<{ path: string[] }> };
type AuthMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

async function handleAuthRequest(
  request: Request,
  context: AuthContext,
  method: AuthMethod,
): Promise<Response> {
  const auth = getNeonAuth();
  if (!auth) {
    return Response.json({ message: "Private preview sign-in is not configured." }, { status: 503 });
  }

  const { path } = await context.params;
  const [group, provider] = path;

  // Reviewer accounts are provisioned separately. This endpoint never creates accounts.
  if (group === "sign-up") {
    return Response.json({ message: "Sign-up is disabled." }, { status: 404 });
  }

  if (group === "sign-in") {
    if (method !== "POST" || provider !== "email") {
      return Response.json({ message: "Sign-in method is unavailable." }, { status: 404 });
    }

    let email: unknown;
    try {
      email = (await request.clone().json() as { email?: unknown }).email;
    } catch {
      return Response.json({ message: "Unable to sign in with these details." }, { status: 400 });
    }

    if (!hasPreviewEmailAllowlist() || !isPreviewEmailAllowed(email)) {
      return Response.json({ message: "Unable to sign in with these details." }, { status: 401 });
    }
  }

  return auth.handler()[method](request, context);
}

export const GET = (request: Request, context: AuthContext) => handleAuthRequest(request, context, "GET");
export const POST = (request: Request, context: AuthContext) => handleAuthRequest(request, context, "POST");
export const PUT = (request: Request, context: AuthContext) => handleAuthRequest(request, context, "PUT");
export const PATCH = (request: Request, context: AuthContext) => handleAuthRequest(request, context, "PATCH");
export const DELETE = (request: Request, context: AuthContext) => handleAuthRequest(request, context, "DELETE");

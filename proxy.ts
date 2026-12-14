import { NextRequest, NextResponse } from "next/server";
import { hasPreviewEmailAllowlist } from "@/lib/auth/access";
import { getNeonAuth } from "@/lib/auth/server";

const localHosts = new Set(["localhost", "127.0.0.1", "::1"]);

export default async function proxy(request: NextRequest) {
  // Local preview remains easy to inspect; this bypass is limited to loopback hosts.
  if (localHosts.has(request.nextUrl.hostname)) {
    return NextResponse.next();
  }

  const auth = getNeonAuth();
  if (!auth || !hasPreviewEmailAllowlist()) {
    return new NextResponse("Private preview access is not configured.", { status: 503 });
  }

  return auth.middleware({
    loginUrl: "/auth/sign-in",
    publicRoutes: ["/auth/sign-in", "/api/notifications/dispatch"],
  })(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

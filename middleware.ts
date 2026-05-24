import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ADMIN_COOKIE = "emlak_admin";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (!pathname.startsWith("/admin")) return NextResponse.next();

  const cookie = req.cookies.get(ADMIN_COOKIE)?.value;
  const expected = process.env.ADMIN_PASSWORD ?? "demo123";

  if (cookie === expected) return NextResponse.next();

  // Basic Auth challenge
  const auth = req.headers.get("authorization");
  if (auth?.startsWith("Basic ")) {
    const decoded = atob(auth.slice(6));
    const [, pwd] = decoded.split(":");
    if (pwd === expected) {
      const res = NextResponse.next();
      res.cookies.set(ADMIN_COOKIE, expected, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 60 * 60 * 8,
      });
      return res;
    }
  }

  return new NextResponse("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Admin"' },
  });
}

export const config = {
  matcher: ["/admin/:path*"],
};

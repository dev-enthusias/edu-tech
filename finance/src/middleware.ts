import { NextRequest, NextResponse } from "next/server";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const excludedPaths = [
    "/api/login",
    "/api/register",
    "/api/activate",
    "/api/forgot-password",
    "/api/reset",
  ];

  if (excludedPaths.some((path) => pathname.startsWith(path)))
    return NextResponse.next();

  const token = req.cookies.get("token");
  if (!token) {
    const otpToken = req.cookies.get("otpToken");
    if (!token || !otpToken) {
      if (token && (pathname === "/api/me" || pathname === "/api/otp"))
        return NextResponse.next();
    }
    if (pathname.startsWith("/api"))
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    return NextResponse.redirect(new URL("/", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/me/:path*", "/api/:path*"],
};

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { AUTH_COOKIE_NAME, verifySessionToken } from "@/lib/auth";

export async function middleware(request: NextRequest) {
    const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
    const session = token ? await verifySessionToken(token) : null;

    const { pathname } = request.nextUrl;

    // Protect /admin routes
    if (pathname.startsWith("/admin") && !session) {
        const loginUrl = new URL("/login", request.url);
        return NextResponse.redirect(loginUrl);
    }

    // Redirect logged-in users away from /login
    if (pathname === "/login" && session) {
        const adminUrl = new URL("/admin", request.url);
        return NextResponse.redirect(adminUrl);
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/admin/:path*", "/login"],
};

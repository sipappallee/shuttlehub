import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
    const pathname = request.nextUrl.pathname;

    if (pathname.startsWith("/admin")) {
        const token = request.cookies.get("token_admin")?.value;
        const role = request.cookies.get("role_admin")?.value;

        if (!token || role !== "admin") {
            return NextResponse.redirect(new URL("/", request.url));
        }
    }

    if (pathname.startsWith("/wasit")) {
        const token = request.cookies.get("token_wasit")?.value;
        const role = request.cookies.get("role_wasit")?.value;

        if (!token || role !== "wasit") {
            return NextResponse.redirect(new URL("/", request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/admin/:path*", "/wasit/:path*"],
};
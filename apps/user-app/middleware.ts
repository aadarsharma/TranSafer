import { NextRequest, NextResponse } from "next/server";

// Remembers who a scanned payment code was for while the visitor signs in
export function middleware(request: NextRequest) {
    const signedIn = request.cookies.getAll().some(c => c.name.includes("next-auth.session-token"));
    const to = request.nextUrl.searchParams.get("to");
    if (signedIn || !to || !/^\d{10}$/.test(to)) {
        return NextResponse.next();
    }
    const url = new URL("/signin", request.url);
    url.searchParams.set("next", `/p2p?to=${to}`);
    return NextResponse.redirect(url);
}

export const config = { matcher: "/p2p" };

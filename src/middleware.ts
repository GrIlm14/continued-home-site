import { NextResponse, type NextRequest } from "next/server";

/**
 * Canonical host redirect: continuedhome.com → www.continuedhome.com (301),
 * per the gameplan. Railway-generated domains are left untouched so the
 * preview URL keeps working.
 */
export function middleware(req: NextRequest) {
  const host = req.headers.get("host") ?? "";
  if (host === "continuedhome.com") {
    const url = req.nextUrl.clone();
    url.protocol = "https:";
    url.host = "www.continuedhome.com";
    return NextResponse.redirect(url, 301);
  }
  return NextResponse.next();
}

export const config = {
  // Run on everything except static assets and API media (keep it cheap).
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/media).*)",
  ],
};
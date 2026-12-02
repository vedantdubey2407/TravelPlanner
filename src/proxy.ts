import { getToken } from "next-auth/jwt";
import { NextResponse, type NextRequest } from "next/server";

/** Send signed-out visitors of /trips straight to sign-in with a real 307. */
export async function proxy(req: NextRequest) {
  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET ?? (process.env.NODE_ENV !== "production" ? "dev-only-insecure-secret" : undefined),
  });
  if (!token) {
    const url = new URL("/signin", req.url);
    url.searchParams.set("callbackUrl", req.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

// Only the list page: individual trips may be public and viewable without an account.
export const config = { matcher: ["/trips"] };

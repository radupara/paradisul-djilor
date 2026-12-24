import { NextResponse, type NextRequest } from "next/server";

/**
 * Rutare pe Host (vezi docs/ARCHITECTURE.md §3):
 * - {dj-slug}.portalclienti.ro  → rewrite la /portal/{dj-slug}/...
 * - portalclienti.ro (fără slug) → rewrite la /portal
 * - orice alt host (paradisuldjilor.ro, *.vercel.app, localhost) → nemodificat
 *
 * Subdomeniul e doar branding; izolarea datelor o face autentificarea + dj_id + RLS.
 */
const PORTAL_DOMAIN = process.env.NEXT_PUBLIC_PORTAL_DOMAIN ?? "portalclienti.ro";

export function proxy(request: NextRequest) {
  const host = request.headers.get("host")?.split(":")[0] ?? "";
  const { pathname } = request.nextUrl;

  if (host === PORTAL_DOMAIN || host === `www.${PORTAL_DOMAIN}`) {
    return NextResponse.rewrite(new URL(`/portal${pathname}`, request.url));
  }

  if (host.endsWith(`.${PORTAL_DOMAIN}`)) {
    const slug = host.slice(0, -(PORTAL_DOMAIN.length + 1));
    if (slug && slug !== "www") {
      return NextResponse.rewrite(new URL(`/portal/${slug}${pathname}`, request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  // Nu rula pe fișiere statice, imagini sau rutele interne Next.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/).*)"],
};

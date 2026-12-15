import { NextResponse, type NextRequest } from "next/server";
import { usingVercelHost } from "@/src/lib/seo";

/**
 * Keeps production indexable while hiding preview hosts and non-production deployments.
 * Once a custom domain is set in NEXT_PUBLIC_SITE_URL, the *.vercel.app copies get noindex.
 */
export default function proxy(request: NextRequest) {
  const host = (request.headers.get("host") ?? "").split(":")[0].toLowerCase();
  const nonProduction = Boolean(process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production");
  const previewHost = !usingVercelHost && host.endsWith(".vercel.app");
  const response = NextResponse.next();

  if (nonProduction || previewHost) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|opengraph-image|sitemap.xml|robots.txt).*)"],
};

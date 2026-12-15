import type { MetadataRoute } from "next";
import { siteUrl } from "@/src/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const nonProduction = Boolean(process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production");

  if (nonProduction) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/styleguide"] },
    sitemap: new URL("/sitemap.xml", siteUrl).toString(),
  };
}

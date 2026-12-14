import type { Metadata } from "next";

const fallbackSiteUrl = "https://pramanixlabs-website.vercel.app";

/** Single place to set the public origin. Set NEXT_PUBLIC_SITE_URL when a custom domain is connected. */
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || fallbackSiteUrl).replace(/\/+$/, "");

export const siteHost = new URL(siteUrl).hostname;
/** True while the canonical URL is still a Vercel host rather than a custom domain. */
export const usingVercelHost = siteHost.endsWith(".vercel.app");

export function pageMetadata(title: string, description: string, path: string): Metadata {
  const url = new URL(path, siteUrl).toString();
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title: `${title} · Pramanix Labs`, description, url, type: "website", images: ["/opengraph-image"] },
    twitter: { card: "summary_large_image", title: `${title} · Pramanix Labs`, description, images: ["/opengraph-image"] },
  };
}

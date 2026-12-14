import type { Metadata } from "next";

export const siteUrl = "https://pramanixlabs-website.vercel.app";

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

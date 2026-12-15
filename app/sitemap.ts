import type { MetadataRoute } from "next";
import { projects } from "@/src/data/content";
import { siteUrl } from "@/src/lib/seo";

const slugify = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const publicRoutes = [
  "/",
  "/products",
  "/agents",
  "/services",
  "/work",
  "/about",
  "/manthan-lonkar",
  "/contact",
  "/legal/privacy",
  "/legal/terms",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const productRoutes = projects.map(project => "/products/" + slugify(project.name));
  const projectProfileRoutes = projects.map(project => "/work/" + slugify(project.name));
  return [...publicRoutes, ...productRoutes, ...projectProfileRoutes].map(path => ({
    url: new URL(path, siteUrl).toString(),
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : 0.65,
  }));
}

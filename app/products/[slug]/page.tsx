import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductDeviceFlip } from "@/components/sections/ProductDeviceFlip";
import { projects } from "@/src/data/content";
import { pageMetadata } from "@/src/lib/seo";

const slugify = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function generateStaticParams() {
  return projects.map(project => ({ slug: slugify(project.name) }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find(item => slugify(item.name) === slug);
  return project
    ? pageMetadata(project.name, project.description, "/products/" + slug)
    : pageMetadata("Product not found", "This product page could not be found.", "/products/" + slug);
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find(item => slugify(item.name) === slug);
  if (!project) notFound();

  return (
    <main id="main-content" className="shell page-shell product-detail-page">
      <p className="eyebrow">PROJECT / {project.code} · {project.category.toUpperCase()}</p>
      <h1 className="display">{project.name}.</h1>
      <p className="lead">{project.description}</p>
      {project.name === "Pramanix AI" && (
        <figure className="product-ai-artwork">
          <Image
            src="/pramanix-ai-app-artwork.jpg"
            alt="Pramanix AI app-style emblem from the supplied brand artwork"
            width={1536}
            height={1536}
            priority
          />
          <figcaption>Pramanix AI · product artwork</figcaption>
        </figure>
      )}
      <ProductDeviceFlip name={project.name} category={project.category} status={project.status} description={project.description} tags={project.tags} />
      <div className="product-detail-actions">
        {project.href
          ? <a className="button" href={project.href} target="_blank" rel="noreferrer">View public repository ↗</a>
          : <Link className="button" href="/contact">Ask about this project ↗</Link>}
        <Link className="button button-outline" href="/products">All products</Link>
      </div>
    </main>
  );
}

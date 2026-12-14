import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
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
    ? pageMetadata(project.name + " project profile", project.description, "/work/" + slug)
    : pageMetadata("Project profile not found", "This project profile could not be found.", "/work/" + slug);
}

export default async function WorkDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find(item => slugify(item.name) === slug);
  if (!project) notFound();

  const nextProject = projects[(projects.indexOf(project) + 1) % projects.length];
  return (
    <main id="main-content" className="shell page-shell project-profile-page">
      <p className="eyebrow">PROJECT PROFILE / {project.category.toUpperCase()}</p>
      <h1 className="display">{project.name}.</h1>
      <p className="lead">{project.description}</p>
      <section className="project-profile-record" aria-labelledby="project-record-heading">
        <span className="mono-label">CURRENT PROJECT RECORD · {project.code}</span>
        <h2 id="project-record-heading">Scope and status</h2>
        <p>{project.description}</p>
        <ul className="product-tags" aria-label="Project areas">
          {project.tags.map(tag => <li key={tag}>{tag}</li>)}
        </ul>
        <p className="status-label">{project.status.toUpperCase()}</p>
      </section>
      <p className="placeholder-note">This is a project profile, not a client case study. Verified outcomes and client material have not been supplied.</p>
      <div className="project-profile-actions">
        {project.href && <a className="button" href={project.href} target="_blank" rel="noreferrer">View public repository ↗</a>}
        <Link className="button button-outline" href="/work">All project profiles</Link>
        <Link className="next-project-link" href={`/work/${slugify(nextProject.name)}`}>Next profile: {nextProject.name} ↗</Link>
      </div>
    </main>
  );
}

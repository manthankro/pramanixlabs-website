"use client";

import { useState } from "react";
import { projects } from "@/src/data/content";
import { ProjectArtifactPreview } from "@/components/sections/ProjectArtifactPreview";

const activeProjects = projects.filter((project) => !project.upcoming);
const earlyConcepts = projects.filter((project) => project.upcoming);

const filters = [
  { id: "all", label: "ALL", detail: "All systems and explorations" },
  { id: "active", label: "ACTIVE / PUBLIC", detail: "Systems with an active or public status" },
  { id: "explore", label: "EXPLORATIONS / UNVERIFIED", detail: "Early concepts with no verified outcome" },
] as const;

type FilterId = (typeof filters)[number]["id"];

export function WorkShowcase() {
  const [filter, setFilter] = useState<FilterId>("all");
  const showActive = filter !== "explore";
  const showConcepts = filter !== "active";
  const shown = (showActive ? activeProjects.length : 0) + (showConcepts ? earlyConcepts.length : 0);

  return (
    <div className="work-showcase">
      <div className="work-filter" role="group" aria-label="Filter work by status">
        <span className="work-filter-label">FILTER /</span>
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={filter === item.id}
            title={item.detail}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
        <span className="work-filter-count" aria-live="polite">{String(shown).padStart(2, "0")} SHOWN</span>
      </div>

      {showActive && (
        <div className="work-showcase-grid">
          {activeProjects.map((project, index) => (
            <article className={`work-showcase-card${index === 0 ? " is-featured" : ""}`} key={project.code}>
              <ProjectArtifactPreview system={project.name as "Restovra" | "KavachScan" | "Pramanix AI"} />
              <div className="work-showcase-copy">
                <div className="work-showcase-meta"><span>{project.code} / {project.category}</span><span>{project.status}</span></div>
                <h3>{project.name}</h3>
                <p>{project.description}</p>
                <div className="work-showcase-foot">
                  <div className="project-directory-tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
                  {project.href && <a href={project.href} target="_blank" rel="noreferrer">Open public repository ↗</a>}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {showConcepts && earlyConcepts.length > 0 && (
        <section className="lab-notes" aria-labelledby="lab-notes-title">
          <div className="lab-notes-heading"><div><span>EARLY CONCEPTS / NOT COMMITTED ROADMAP</span><h3 id="lab-notes-title">Lab notes</h3></div><span>{earlyConcepts.length.toString().padStart(2, "0")} EXPLORATIONS</span></div>
          <div className="lab-notes-grid">
            {earlyConcepts.map((project) => (
              <article key={project.code}>
                <span>{project.code} / {project.category}</span>
                <h4>{project.name}</h4>
                <p>{project.description}</p>
                <small>{project.status.toUpperCase()}</small>
              </article>
            ))}
          </div>
        </section>
      )}
      <p className="section-footnote">Previews show interface concepts and planned review steps. They are not screenshots or records of completed tests.</p>
    </div>
  );
}

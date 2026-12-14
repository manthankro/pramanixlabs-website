"use client";

import { useId, useRef, useState } from "react";
import { ProjectArtifactPreview } from "@/components/sections/ProjectArtifactPreview";

export type ProofVerdict = "PASS" | "NEEDS_REVIEW" | "UNSUPPORTED";

export interface ProofEntry {
  id: string;
  code: string;
  system: "Restovra" | "KavachScan" | "Pramanix AI";
  claim: string;
  inputConstraint: string;
  verificationStep: string;
  verdict: ProofVerdict;
  boundaryNote: string;
  artifactRef: string;
}

export interface ProofLedgerProps {
  entries?: ProofEntry[];
  title?: string;
}

/** Scope notes mirror the public project descriptions. No test result is implied. */
export const DEFAULT_ENTRIES: ProofEntry[] = [
  {
    id: "restovra-scope",
    code: "PRF-01",
    system: "Restovra",
    claim: "An in-development, self-hosted recovery assurance workbench for SQLite and PostgreSQL backups.",
    inputConstraint: "Use only authorised backups and isolated recovery targets during evaluation.",
    verificationStep: "No restore evidence is connected here. Record backup integrity, restore outcome and schema checks before making recovery claims.",
    verdict: "NEEDS_REVIEW",
    boundaryNote: "The project is in development. No production-readiness or successful-recovery result is claimed here.",
    artifactRef: "NO RESTORE ARTIFACT CONNECTED",
  },
  {
    id: "kavachscan-scope",
    code: "PRF-02",
    system: "KavachScan",
    claim: "A consent-first, read-only website and email security checker for small businesses in India.",
    inputConstraint: "Controlled evaluation. Inspect only authorised sites and selected public website or email settings.",
    verificationStep: "No scan results are connected here. Review each observation against its source record and document the check's limits.",
    verdict: "NEEDS_REVIEW",
    boundaryNote: "This is not a penetration test, security certification or proof that a site is fully secure.",
    artifactRef: "NO EVALUATION ARTIFACT CONNECTED",
  },
  {
    id: "pramanix-ai-scope",
    code: "PRF-03",
    system: "Pramanix AI",
    claim: "An AI engineering mentor and capstone companion for architecture, software concepts, debugging and viva preparation.",
    inputConstraint: "Educational support only. Students and reviewers remain responsible for checking generated guidance.",
    verificationStep: "No model evaluation results are connected here. Quality needs review against expert-checked examples before performance claims.",
    verdict: "NEEDS_REVIEW",
    boundaryNote: "The project does not replace an instructor, expert review or production code review.",
    artifactRef: "NO EVALUATION ARTIFACT CONNECTED",
  },
];

const VERDICT_META: Record<ProofVerdict, { label: string; className: string; dotClassName: string }> = {
  PASS: { label: "VERIFIED PASS", className: "is-pass", dotClassName: "is-pass" },
  NEEDS_REVIEW: { label: "EVIDENCE NOT CONNECTED", className: "is-review", dotClassName: "is-review" },
  UNSUPPORTED: { label: "UNSUPPORTED CLAIM", className: "is-unsupported", dotClassName: "is-unsupported" },
};

export function ProofLedger({
  entries = DEFAULT_ENTRIES,
  title = "PROJECT SCOPE / EVIDENCE BOUNDARIES",
}: ProofLedgerProps) {
  const baseId = useId().replace(/:/g, "");
  const [selectedId, setSelectedId] = useState(entries[0]?.id ?? "");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeIndex = Math.max(0, entries.findIndex((entry) => entry.id === selectedId));
  const activeEntry = entries[activeIndex];

  if (!activeEntry) return null;

  const activeVerdict = VERDICT_META[activeEntry.verdict];
  const tabId = (index: number) => `${baseId}-tab-${index}`;
  const panelId = (index: number) => `${baseId}-panel-${index}`;

  function handleTabKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | undefined;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (index + 1) % entries.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (index - 1 + entries.length) % entries.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = entries.length - 1;
    if (nextIndex === undefined) return;
    event.preventDefault();
    setSelectedId(entries[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <section className="proof-ledger" aria-label={title}>
      <header className="proof-ledger-header">
        <div className="proof-ledger-heading">
          <span className="proof-ledger-signal" aria-hidden="true" />
          <span>{title}</span>
        </div>
        <span className="proof-ledger-path">ls project-evidence/</span>
      </header>

      <p className="proof-ledger-note">
        Current project scope and its evidence boundary. This page does not query live systems or contain connected test artifacts.
      </p>

      <div className="proof-ledger-tabs" role="tablist" aria-label="Select a project record">
        {entries.map((entry, index) => {
          const isSelected = entry.id === activeEntry.id;
          return (
            <button
              key={entry.id}
              ref={(node) => { tabRefs.current[index] = node; }}
              id={tabId(index)}
              className={`proof-ledger-tab${isSelected ? " is-selected" : ""}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={panelId(index)}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setSelectedId(entry.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            >
              <span className="proof-ledger-tab-code">{entry.code}</span>
              <span className="proof-ledger-tab-name">{entry.system}</span>
              <span className="proof-ledger-tab-marker" aria-hidden="true" />
            </button>
          );
        })}
      </div>

      <div
        id={panelId(activeIndex)}
        className="proof-ledger-panel"
        role="tabpanel"
        aria-labelledby={tabId(activeIndex)}
        tabIndex={0}
      >
        <div className="proof-ledger-claim-row">
          <div className="proof-ledger-claim">
            <p className="proof-ledger-label">PROJECT SCOPE</p>
            <h3>{activeEntry.claim}</h3>
          </div>
          <span className={`proof-ledger-verdict ${activeVerdict.className}`}>
            <span className={`proof-ledger-verdict-dot ${activeVerdict.dotClassName}`} aria-hidden="true" />
            {activeVerdict.label}
          </span>
        </div>

        <ProjectArtifactPreview system={activeEntry.system} />

        <div className="proof-ledger-details">
          <article className="proof-ledger-detail">
            <h4>01 / SCOPE &amp; CONSTRAINT</h4>
            <p>{activeEntry.inputConstraint}</p>
          </article>
          <article className="proof-ledger-detail is-check">
            <h4>02 / EVIDENCE STATUS</h4>
            <p>{activeEntry.verificationStep}</p>
          </article>
          <article className="proof-ledger-detail is-boundary">
            <h4>03 / LIMIT OF CLAIM</h4>
            <p>{activeEntry.boundaryNote}</p>
          </article>
        </div>

        <div className="proof-ledger-artifact">
          <span>ARTIFACT</span>
          <code>{activeEntry.artifactRef}</code>
        </div>
      </div>
    </section>
  );
}

export default ProofLedger;

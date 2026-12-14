type ProjectName = "Restovra" | "KavachScan" | "Pramanix AI";

const recoverySteps = [
  ["01", "Backup identity", "Hash source and record provenance"],
  ["02", "Isolated restore", "Restore to a separate target"],
  ["03", "Schema assertions", "Compare expected structure"],
  ["04", "Human review", "Attach notes before sign-off"],
] as const;

const sampleChecks = [
  ["TRANSPORT", "TLS / HTTPS", "TLS 1.3 · example certificate details"],
  ["EMAIL AUTH", "SPF", "v=spf1 include:mail.example ~all"],
  ["EMAIL AUTH", "DKIM", "selector1._domainkey · example key"],
  ["EMAIL POLICY", "DMARC", "p=quarantine · example policy"],
  ["RESPONSE HEADERS", "HSTS", "max-age=31536000 · example header"],
] as const;

export function ProjectArtifactPreview({ system }: { system: ProjectName }) {
  if (system === "Restovra") {
    return (
      <figure className="artifact-preview recovery-preview">
        <figcaption><span>RECOVERY DRILL / REVIEW PATH</span><span>ILLUSTRATIVE · NOT EXECUTED</span></figcaption>
        <ol className="recovery-timeline">
          {recoverySteps.map(([number, title, description]) => (
            <li key={number}>
              <span className="recovery-step-number">{number}</span>
              <span className="recovery-step-copy"><strong>{title}</strong><small>{description}</small></span>
              <span className="recovery-step-status">NOT RUN</span>
            </li>
          ))}
        </ol>
        <p className="artifact-preview-note">A planned evidence sequence for authorised SQLite / PostgreSQL backups. No restore is performed by this page.</p>
      </figure>
    );
  }

  if (system === "KavachScan") {
    return (
      <figure className="artifact-preview scan-preview">
        <figcaption><span>SAFE SAMPLE / SMALL BUSINESS REPORT</span><span>EXAMPLE DATA</span></figcaption>
        <div className="scan-report-host"><span>HOST</span><code>business.example</code><span className="scan-report-badge">NO HOST QUERIED</span></div>
        <ul className="scan-check-list">
          {sampleChecks.map(([group, title, value]) => (
            <li key={title}><span className="scan-check-group">{group}</span><strong>{title}</strong><code>{value}</code><span className="scan-check-example">SAMPLE</span></li>
          ))}
        </ul>
        <p className="artifact-preview-note">Illustrative layout only. This reserved example domain was not scanned; values are placeholders, not findings.</p>
      </figure>
    );
  }

  return (
    <figure className="artifact-preview mentor-preview">
      <figcaption><span>LEARNING SESSION / EXAMPLE</span><span>NO MODEL RESULT CLAIMED</span></figcaption>
      <p className="mentor-question">“How should I split my capstone into services?”</p>
      <div className="mentor-response"><span>GUIDANCE PATH</span><strong>Clarify constraints → compare options → review trade-offs</strong><small>An example interaction shape, not a quality or evaluation result.</small></div>
    </figure>
  );
}

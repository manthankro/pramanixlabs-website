const directories: Record<string, string> = {
  "02": "SYSTEMS",
  "03": "AGENTS",
  "04": "CAPABILITIES",
  "05": "WORK",
  "06": "PROCESS",
};

export function SectionHeading({ number, title, lead }: { number: string; title: string; lead?: string }) {
  return (
    <div className="section-heading">
      <p className="eyebrow"><span>{number}</span><span>{directories[number] ?? "STUDIO"}</span></p>
      <h2>{title}</h2>
      {lead && <p className="section-lead">{lead}</p>}
    </div>
  );
}

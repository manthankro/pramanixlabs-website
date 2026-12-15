type Props = {
  children: React.ReactNode;
  tone?: "live" | "beta" | "coming";
};

export function Badge({ children, tone = "coming" }: Props) {
  return <span className={`ui-badge badge-${tone}`} data-tone={tone}>{children}</span>;
}

type Props = {
  children: React.ReactNode;
  as?: "p" | "span";
  className?: string;
};

export function Kicker({ children, as = "p", className = "" }: Props) {
  const classes = `eyebrow${className ? ` ${className}` : ""}`;
  if (as === "span") return <span className={classes}>{children}</span>;
  return <p className={classes}>{children}</p>;
}

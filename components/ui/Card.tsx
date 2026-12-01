type Props = {
  children: React.ReactNode;
  className?: string;
  as?: "article" | "div" | "section";
};

export function Card({ children, className = "", as = "article" }: Props) {
  const classNames = `ui-card${className ? ` ${className}` : ""}`;
  if (as === "section") return <section className={classNames}>{children}</section>;
  if (as === "div") return <div className={classNames}>{children}</div>;
  return <article className={classNames}>{children}</article>;
}

import Link from "next/link";

type Props = {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "ghost";
  className?: string;
};

export function Button({ href, children, variant = "primary", className = "" }: Props) {
  return (
    <Link href={href} className={`button button-${variant}${className ? ` ${className}` : ""}`}>
      {children}
    </Link>
  );
}

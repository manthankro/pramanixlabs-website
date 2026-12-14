import type { SVGProps } from "react";

type Props = SVGProps<SVGSVGElement> & { variant?: "primary" | "reverse" | "mono" };
const ink = { primary: "#0B0C0E", reverse: "#F2F1ED", mono: "currentColor" };
const line = { primary: "#007B93", reverse: "#19C3E6", mono: "currentColor" };

export function Logo({ variant = "reverse", ...props }: Props) {
  return <svg viewBox="148 96 216 320" role="img" aria-label="Pramanix Labs mark" {...props}>
    <path fill={ink[variant]} d="M148 108H248V404H148V348H196V284H148V228H196V164H148Z" />
    <path fill={ink[variant]} d="M264 108H364V164H316V228H364V284H316V348H364V404H264Z" />
    <rect x="252" y="96" width="8" height="320" fill={line[variant]} />
  </svg>;
}

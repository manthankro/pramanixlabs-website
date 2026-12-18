type Props = { className?: string };

/** Reuses the supplied emblem geometry for the homepage and its short intro. */
export function BrandMarkAssembly({ className = "" }: Props) {
  return (
    <svg
      className={`brand-mark-assembly ${className}`.trim()}
      viewBox="148 96 216 320"
      aria-hidden="true"
      focusable="false"
    >
      <path
        className="brand-mark-half brand-mark-left"
        fill="#F2F2F2"
        d="M148 108H248V404H148V348H196V284H148V228H196V164H148Z"
      />
      <path
        className="brand-mark-half brand-mark-right"
        fill="#F2F2F2"
        d="M264 108H364V164H316V228H364V284H316V348H364V404H264Z"
      />
      <rect
        className="brand-mark-seam"
        x="252"
        y="96"
        width="8"
        height="320"
        fill="#00CFE8"
      />
    </svg>
  );
}

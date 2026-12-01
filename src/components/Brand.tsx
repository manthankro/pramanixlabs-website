type BrandProps = {
  href?: string
  compact?: boolean
}

export default function Brand({ href = '#top', compact = false }: BrandProps) {
  return (
    <a className={compact ? 'px-brand px-brand-compact' : 'px-brand'} href={href} aria-label="Pramanix Labs — home">
      <svg className="px-brand-mark" viewBox="148 96 216 320" role="img" aria-label="Pramanix Labs mark">
        <path className="px-brand-half" d="M148 108H248V404H148V348H196V284H148V228H196V164H148Z" />
        <path className="px-brand-half" d="M264 108H364V164H316V228H364V284H316V348H364V404H264Z" />
        <rect className="px-brand-line" x="252" y="96" width="8" height="320" />
      </svg>
      {!compact && <span className="px-brand-lockup"><b>PRAMANIX</b><small>LABS</small><i>IMAGINE. BUILD. EVOLVE.</i></span>}
    </a>
  )
}

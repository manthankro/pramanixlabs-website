type BrandProps = { href?: string; compact?: boolean }
export default function Brand({ href = '#top', compact = false }: BrandProps) {
  return <a className="brand v2-brand" href={href} aria-label="PramanixLabs — home">
    <svg className="v2-brand-symbol" viewBox="0 0 48 42" aria-hidden="true">
      <path d="M3 3h18v8H10v5h11v8H10v5h11v8H3v-8h7v-5H3v-8h7v-5H3z" />
      <path d="M45 3H27v8h11v5H27v8h11v5H27v8h18v-8h-7v-5h7v-8h-7v-5h7z" />
      <path className="v2-brand-axis" d="M24 0v42" />
    </svg>
    {!compact && <span className="v2-brand-word">PRAMANIX<span>LABS</span><small>IMAGINE. BUILD. EVOLVE.</small></span>}
  </a>
}
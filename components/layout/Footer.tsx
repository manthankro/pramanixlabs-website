import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { FooterTunnel } from "@/components/sections/FooterTunnel";

const socials = [
  ["https://www.linkedin.com/company/pramanix-labs/", "LinkedIn"],
  ["https://www.instagram.com/pramanixlabs/", "Instagram"],
  ["https://github.com/manthankro", "GitHub"],
] as const;

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-hyperspace" aria-hidden="true" />
      <FooterTunnel />
      <div className="shell">
        <div className="footer-top">
          <div className="footer-brand-column">
      <Link className="brand-lockup" href="/">
        <Logo className="brand-mark" variant="reverse" aria-hidden="true" />
        <span className="brand-word"><strong>PRAMANIX <span>LABS</span></strong><small>IMAGINE. BUILD. EVOLVE.</small></span>
            </Link>
            <p className="footer-tagline">Technology, built with purpose. An independent technology studio in Pune, India.</p>
          </div>
          <nav className="footer-links" aria-label="Footer navigation">
            {["Products", "Agents", "Services", "Work", "About", "Contact"].map((item) => (
              <Link key={item} href={item === "Contact" ? "/contact" : `/${item.toLowerCase()}`}>{item}</Link>
            ))}
            <Link href="/manthan-lonkar">Founder</Link>
            {socials.map(([href, label]) => <a key={label} href={href} target="_blank" rel="noreferrer">{label}</a>)}
            <Link href="/legal/privacy">Privacy</Link>
            <Link href="/legal/terms">Terms</Link>
          </nav>
        </div>
        <div className="footer-closing-brand" aria-label="Pramanix Labs — less noise, more meaning">
          <div className="footer-signature">
            <Logo className="footer-closing-mark" variant="reverse" aria-hidden="true" />
            <span>PRAMANIX<span>LABS</span></span>
          </div>
          <p className="footer-signoff"><small>INDEPENDENT BY DESIGN</small><strong>Less noise.<br />More meaning.</strong></p>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Pramanix Labs. All rights reserved.</span>
          <span>Independent technology studio · Pune, India</span>
        </div>
      </div>
    </footer>
  );
}

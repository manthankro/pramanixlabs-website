import type { Metadata } from "next";
import styles from "../styleguide.module.css";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Kicker } from "@/components/ui/Kicker";
import { Marquee } from "@/components/ui/Marquee";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Chip } from "@/components/ui/Chip";
import { Counter } from "@/components/motion/Counter";
import { ClipReveal } from "@/components/motion/ClipReveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Magnetic } from "@/components/motion/Magnetic";

export const metadata: Metadata = {
  title: "UI styleguide",
  description: "Private component and design-token reference for Pramanix Labs.",
  robots: { index: false, follow: false },
};

const swatches = [
  ["Background", "#06070A", "var(--bg)"],
  ["Surface", "#0D0F14", "var(--surface)"],
  ["Elevated", "#14171E", "var(--elevated)"],
  ["Text", "#F2F1ED", "var(--text)"],
  ["Secondary", "#B9BCC3", "#B9BCC3"],
  ["Muted", "#8A8F98", "var(--mute)"],
  ["Logo teal", "#007B93", "#007B93"],
  ["Screen cyan", "#19C3E6", "var(--accent)"],
];

export default function StyleguidePage() {
  return (
    <main id="main-content" className={styles.page}>
      <div className="shell">
        <header className="kit-hero">
          <Kicker>INTERNAL REFERENCE / 02</Kicker>
          <h1 className="display">The system<br /><em>behind the surface.</em></h1>
          <p className="lead">A working reference for Pramanix Labs interface components, tokens, states and motion. Not a public product page.</p>
          <div className="kit-meta"><span>UI KIT / EDITION 01</span><span>DESIGN TOKENS · COMPONENTS · MOTION</span></div>
        </header>

        <section className="kit-section" aria-labelledby="kit-colors">
          <div className="kit-section-head"><Kicker>01 / FOUNDATION</Kicker><h2 id="kit-colors">Colour, with restraint.</h2><p>Near-black, off-white and one restrained cyan accent. Logo teal remains distinct from the brighter screen accent.</p></div>
          <div className="kit-swatches">
            {swatches.map(([name, hex, value]) => <div className="kit-swatch" key={name}><span style={{ background: value }} /><div><strong>{name}</strong><code>{hex}</code></div></div>)}
          </div>
        </section>

        <section className="kit-section" aria-labelledby="kit-type">
          <div className="kit-section-head"><Kicker>02 / TYPOGRAPHY</Kicker><h2 id="kit-type">A clear voice.</h2><p>Instrument Serif for display, Geist for interface and body copy, Geist Mono for technical labels.</p></div>
          <div className="kit-type-sample"><span>DISPLAY / INSTRUMENT SERIF</span><p className="kit-display-sample">Precision you can see.</p><span>BODY / GEIST</span><p className="kit-body-sample">Good software makes complex systems feel understandable. Every interaction should have a reason.</p><span>LABEL / GEIST MONO</span><p className="kit-mono-sample">SYSTEM STATUS / READY / 001</p></div>
        </section>

        <section className="kit-section" aria-labelledby="kit-buttons">
          <div className="kit-section-head"><Kicker>03 / ACTIONS</Kicker><h2 id="kit-buttons">Buttons and links.</h2><p>Clear hierarchy, comfortable hit areas and visible keyboard focus.</p></div>
          <div className="kit-demo-row"><Button href="/contact">Primary action <span>↗</span></Button><Button href="/products" variant="ghost">Secondary action <span>→</span></Button><Link className="kit-text-link" href="/about">Text link ↗</Link></div>
        </section>

        <section className="kit-section" aria-labelledby="kit-badges">
          <div className="kit-section-head"><Kicker>04 / STATUS</Kicker><h2 id="kit-badges">Badges and chips.</h2><p>Use status labels only when they describe real product or project state.</p></div>
          <div className="kit-demo-row"><Badge tone="live">Live</Badge><Badge tone="beta">Beta</Badge><Badge tone="coming">In development</Badge><Chip>AI systems</Chip><Chip defaultSelected>Selected chip</Chip><Chip disabled>Unavailable</Chip></div>
        </section>

        <section className="kit-section" aria-labelledby="kit-cards">
          <div className="kit-section-head"><Kicker>05 / CONTAINERS</Kicker><h2 id="kit-cards">Cards and counters.</h2><p>Hairline borders and quiet surfaces; no unnecessary shadows or glass effects.</p></div>
          <div className="kit-card-grid"><Card><Kicker>01 / SYSTEMS</Kicker><h3>Build with intent.</h3><p>Use a card to group related information, not to decorate every paragraph.</p></Card><Card><Kicker>02 / DELIVERY</Kicker><h3>Prove the outcome.</h3><p>Keep claims specific, attributable and verifiable.</p></Card></div>
          <div className="kit-counter-row"><Counter value="01" label="Example index" /><Counter value="AA" label="Contrast target" /><Counter value="4px" label="Base spacing grid" /></div>
        </section>

        <section className="kit-section" aria-labelledby="kit-fields">
          <div className="kit-section-head"><Kicker>06 / FORMS</Kicker><h2 id="kit-fields">Fields with clear states.</h2><p>Labels stay visible. Help and error text are programmatically associated with their fields.</p></div>
          <div className="kit-form-demo">
            <Input id="styleguide-name" label="Your name" placeholder="Ada Lovelace" hint="Use the name you would like us to use." />
            <Input id="styleguide-email" label="Email address" type="email" placeholder="ada@example.com" required />
            <Input id="styleguide-error" label="Invalid example" defaultValue="not-an-email" error="Enter a valid email address." />
            <Select id="styleguide-project" label="Project type" options={[{ label: "Choose a project type", value: "", disabled: true }, { label: "AI systems", value: "ai" }, { label: "Custom software", value: "software" }, { label: "Web or mobile app", value: "app" }]} defaultValue="" hint="Choose the closest match." />
          </div>
        </section>

        <section className="kit-section" aria-labelledby="kit-motion">
          <div className="kit-section-head"><Kicker>07 / MOTION</Kicker><h2 id="kit-motion">Movement has a job.</h2><p>Reveal, guide or provide feedback. All content remains readable when motion is disabled.</p></div>
          <div className="kit-motion-grid"><ClipReveal><div className="kit-motion-tile"><span>CLIP REVEAL / SCROLL</span><strong>Reveal the detail.</strong></div></ClipReveal><SplitReveal><div className="kit-motion-tile"><span>SPLIT REVEAL / SCROLL</span><strong>Bring focus to the message.</strong></div></SplitReveal><Magnetic><div className="kit-motion-tile kit-magnetic-tile"><span>MAGNETIC / POINTER</span><strong>Move with intent.</strong></div></Magnetic></div>
        </section>

        <section className="kit-section kit-last" aria-labelledby="kit-guidance">
          <div className="kit-section-head"><Kicker>08 / USAGE</Kicker><h2 id="kit-guidance">A system, not a catalogue.</h2><p>Components are primitives. Use them consistently, but do not force every primitive into every page.</p></div>
          <Marquee items={["PRECISION","CLARITY","PROOF","PURPOSE"]} />
          <p className="kit-note">This route is excluded from search indexing. Return to the <Link href="/">homepage</Link>.</p>
        </section>
      </div>
    </main>
  );
}

import Link from "next/link";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ServiceCarousel } from "@/components/ui/ServiceCarousel";
import { projects, studio } from "@/src/data/content";
import { ContactForm } from "@/components/sections/ContactForm";
import { HeroLiquid } from "@/components/sections/HeroLiquid";
import { ProductStory } from "@/components/sections/ProductStory";
import { ProofLedger } from "@/components/sections/ProofLedger";
import { HomeBrandMark } from "@/components/motion/HomeBrandMark";
import { AnimatedGrid } from "@/components/motion/AnimatedGrid";
import { WorkShowcase } from "@/components/sections/WorkShowcase";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { TerminalTicks } from "@/components/motion/TerminalTicks";

export function Hero() {
  return <section className="hero-section" id="studio"><div className="shell hero-grid"><div className="hero-copy"><p className="eyebrow terminal-arrival"><code><span className="terminal-prompt">&gt;</span><span className="terminal-copy">ls pramanixlabs/</span><i className="terminal-caret" aria-hidden="true"/></code></p><h1 className="hero-title"><span>INTELLIGENCE,</span><br/><span className="hero-dot-display">MADE PROVABLE<span className="hero-terminal-dot">.</span></span></h1><p className="hero-lead">An independent engineering studio building verifiable AI agents, recovery workbench systems, and secure software.</p><p className="hero-telemetry">STUDIO // INDEPENDENT <i/> PUNE, INDIA <i/> AI · SOFTWARE · SECURITY</p><div className="hero-actions"><Link className="button button-primary" href="#products">[ EXPLORE SYSTEMS ↓ ]</Link><a className="button button-ghost" href={studio.github} target="_blank" rel="noreferrer">[ OPEN REPOSITORIES ↗ ]</a></div></div><HomeBrandMark/><div className="hero-visual-wrap"><HeroLiquid/><p className="hero-visual-caption">SYSTEMS ARCHITECTURE / CONCEPT STUDY <span>ILLUSTRATIVE · NOT A LIVE PRODUCT DIAGRAM</span></p></div></div><a className="scroll-cue" href="#manifesto"><span/>SCROLL TO EXPLORE</a></section>;
}

export function Manifesto() {
  const words = "We don't ship demos. We ship systems that run in the real world, measured, explained, and built to last.".split(" ");
  return <section className="manifesto-section" id="manifesto"><div className="shell manifesto-inner"><p className="eyebrow terminal-arrival"><code>&gt; cat philosophy.txt</code></p><p className="manifesto-copy" aria-label={words.join(" ")}>{words.map((word, i) => <span className="manifesto-word" key={i}>{word} </span>)}</p><p className="manifesto-foot">PRAMĀṆA — A MEANS OF VALID KNOWLEDGE.</p></div></section>;
}

export function Products() {
  return <section className="section-block products-section" id="products"><div className="shell"><SectionHeading number="02" title="Three tools. One standard: proof." lead="A growing portfolio of ideas and products across resilience, security and AI-assisted learning. Product status is shown honestly."/><ProductStory items={projects.slice(0, 3)}/><p className="section-footnote">Product descriptions reflect current project scope. Availability and release status may change as development progresses.</p></div></section>;
}

export function Agents() {
  return <section className="section-block agents-section" id="agents"><div className="shell"><SectionHeading number="03" title="Agents that work while you don't." lead="We explore task-focused AI systems that connect reasoning with tools, workflows and human oversight."/><div id="proof" className="proof-ledger-anchor"><ProofLedger/></div><div className="agent-tags"><span>RESEARCH &amp; RETRIEVAL</span><span>WORKFLOW AUTOMATION</span><span>HUMAN OVERSIGHT</span></div></div></section>;
}

export function Services() {
  return <section className="section-block services-section" id="services"><div className="shell"><SectionHeading number="04" title="Build with us." lead="From a first working prototype to software your team can depend on. Explore the six ways we can help."/><ServiceCarousel/></div></section>;
}

export function Work() {
  return <section className="section-block work-section" id="work"><div className="shell"><SectionHeading number="05" title="Work, as it stands." lead="Three active systems, shown at their current stage. Early explorations stay in lab notes until their shape is clearer."/><WorkShowcase/></div></section>;
}

export function Process() {
  return <section className="section-block process-section" id="process"><div className="shell"><SectionHeading number="06" title="Imagine. Build. Evolve." lead="A simple process that keeps the problem, the build and the real-world outcome connected."/><div className="process-scroll"><div className="process-track"><span className="process-progress" aria-hidden="true"/><article><span>01 / IMAGINE</span><h3>Understand the problem.</h3><p>Clarify the people, constraints and outcome before choosing a technology.</p><small>DISCOVERY · SCOPE · DIRECTION</small></article><article><span>02 / BUILD</span><h3>Make it work.</h3><p>Design, engineer and test a focused solution with the right foundations.</p><small>DESIGN · ENGINEERING · VALIDATION</small></article><article><span>03 / EVOLVE</span><h3>Make it better.</h3><p>Learn from real use, improve what matters and keep the system dependable.</p><small>MEASURE · REFINE · MAINTAIN</small></article></div></div></div></section>;
}

export function Proof() {
  return <section className="proof-section" id="proof-commitment"><div className="shell proof-inner"><p className="eyebrow terminal-arrival">&gt; cat proof.txt</p><h2>Trust is built<br/><em>in the details.</em></h2><p>We won&apos;t invent project counts, uptime figures or testimonials. We show project scope clearly and link directly to work that can be inspected.</p><div className="proof-links"><a href={studio.github} target="_blank" rel="noreferrer">Explore the public repository ↗</a><a href={`mailto:${studio.email}`}>Contact the studio · {studio.email} ↗</a><span>BASED IN PUNE, INDIA</span></div></div></section>;
}

export function FinalCTA() {
  return <section className="final-cta" id="contact"><div className="cta-cyan-thread" aria-hidden="true"/><div className="shell final-cta-inner"><p className="eyebrow terminal-arrival">&gt; ./start-project.sh</p><div className="intake-heading"><div><h2>Tell us what<br/><em>you&apos;re building.</em></h2><p>Choose a route into the studio. Your project enquiry is sent through the existing contact flow.</p></div><div className="intake-contact"><span>DIRECT EMAIL</span><a href={`mailto:${studio.email}`}>{studio.email} ↗</a><CopyEmailButton /></div></div><div className="intake-console"><article className="intake-panel intake-beta"><div className="intake-panel-head"><span>[ 01 / BETA ACCESS ]</span><i aria-hidden="true"/></div><p>Ask to hear when a project opens for testing. Tell us which product interests you.</p><span className="intake-state">EMAIL DRAFT · REVIEW BEFORE SENDING</span><a className="button button-ghost" href={`mailto:${studio.email}?subject=${encodeURIComponent("Pramanix Labs beta access")}&body=${encodeURIComponent("Hello Pramanix Labs,\n\nI would like to hear about beta testing opportunities.\n\nProduct of interest:\nPlatform:\n")}`}>[ REQUEST ACCESS ↗ ]</a></article><article className="intake-panel intake-project"><div className="intake-panel-head"><span>[ 02 / PROJECT ENQUIRY ]</span><i aria-hidden="true"/></div><p>Share the scope of your AI, product or software project with the studio.</p><ContactForm/></article><article className="intake-panel intake-feedback"><div className="intake-panel-head"><span>[ 03 / SYSTEMS FEEDBACK ]</span><i aria-hidden="true"/></div><p>Send a bug report, UX note, documentation question or feature request.</p><span className="intake-state">EMAIL DRAFT · REVIEW BEFORE SENDING</span><a className="button button-ghost" href={`mailto:${studio.email}?subject=${encodeURIComponent("Pramanix Labs systems feedback")}&body=${encodeURIComponent("Hello Pramanix Labs,\n\nFeedback type:\nProduct or page:\nDetails:\n")}`}>[ SEND FEEDBACK ↗ ]</a></article></div><p className="intake-disclaimer">Beta access and feedback open a pre-addressed email draft; they do not create accounts or submit data to a service.</p></div></section>;
}

export function HomePage() {
  return <main id="main-content"><AnimatedGrid/><TerminalTicks/><Hero/><Manifesto/><Products/><Agents/><Services/><Work/><Process/><Proof/><FinalCTA/></main>;
}

import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUpRight, Bot, Code2, Layers3, Menu, ShieldCheck, Smartphone, Workflow, X } from 'lucide-react'
import Brand from '../components/Brand'
import InquiryForm from '../components/InquiryForm'
import { projects, services, studio } from '../data/content'
import { useSeo } from '../lib/useSeo'

const nav = [
  ['Studio', '#studio'], ['Products', '#products'], ['Agents', '#agents'],
  ['Services', '#services'], ['Work', '#work'], ['About', '#about'],
]
const icons = [Bot, Layers3, Code2, Smartphone, Code2, Workflow]
const agentSteps = [
  ['01', 'Understand the task', 'Clarify intent, inputs and constraints'],
  ['02', 'Plan the workflow', 'Break work into verifiable steps'],
  ['03', 'Use connected tools', 'Act within defined permissions'],
  ['04', 'Return the result', 'Show outputs and what happened'],
]
function Intro({ number, label, title, description }: { number: string; label: string; title: string; description: string }) {
  return <div className="px-section-intro">
    <div className="px-kicker"><span className="px-kicker-line" />{number} / {label}</div>
    <div className="px-section-heading"><h2>{title}</h2><p>{description}</p></div>
  </div>
}
export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false)
  useSeo({ title: 'Pramanix Labs — Intelligence, made provable.', description: 'An independent technology studio building AI agents, products and software that do real work. Imagine. Build. Evolve.' })
  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>('.px-reveal')
    if (!('IntersectionObserver' in window)) { items.forEach(item => item.classList.add('is-visible')); return }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target) }
    }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
    items.forEach(item => observer.observe(item))
    return () => observer.disconnect()
  }, [])
  return <main id="top" className="px-site">
    <a className="px-skip" href="#main-content">Skip to content</a>
    <header className="px-header"><div className="px-header-inner">
      <Brand />
      <button className="px-menu-toggle" type="button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
      <nav className={menuOpen ? 'px-nav is-open' : 'px-nav'} aria-label="Main navigation">
        {nav.map(item => <a key={item[1]} href={item[1]} onClick={() => setMenuOpen(false)}>{item[0]}</a>)}
        <a className="px-nav-cta" href="#contact" onClick={() => setMenuOpen(false)}>Start a project <ArrowUpRight size={14} /></a>
      </nav>
    </div></header>
    <div id="main-content">
      <section className="px-hero">
        <div className="px-hero-grid" aria-hidden="true" /><div className="px-hero-glow" aria-hidden="true" />
        <div className="px-container px-hero-inner">
          <div className="px-hero-kicker"><span className="px-status-dot" /> Independent technology studio <span className="px-kicker-divider">/</span> Pune, India</div>
          <div className="px-hero-main">
            <div className="px-hero-copy">
              <h1>Intelligence,<br /><em>made provable.</em></h1>
              <p className="px-hero-lede">We build AI agents, digital products and custom software designed to solve real problems — with clarity in how they work and purpose in what they deliver.</p>
              <div className="px-hero-actions"><a className="px-button px-button-primary" href="#contact">Start a project <ArrowUpRight size={16} /></a><a className="px-button px-button-ghost" href="#products">Explore our work <ArrowDown size={15} /></a></div>
            </div>
            <div className="px-hero-art" role="img" aria-label="Abstract Pramanix mark-inspired geometric composition">
              <div className="px-orbit px-orbit-one" /><div className="px-orbit px-orbit-two" /><div className="px-orbit px-orbit-three" />
              <div className="px-orbit-core"><span /></div><div className="px-art-axis" />
              <span className="px-art-label px-art-label-top">SYSTEMS / 001</span><span className="px-art-label px-art-label-bottom">BUILT WITH INTENT</span>
            </div>
          </div>
          <div className="px-hero-bottom"><span>IMAGINE. BUILD. EVOLVE.</span><a href="#studio">Scroll to explore <span className="px-scroll-line" /></a><span>AI / PRODUCTS / SOFTWARE</span></div>
        </div>
      </section>
      <section id="studio" className="px-section px-manifesto"><div className="px-container">
        <Intro number="01" label="The studio" title="We don't ship demos. We build systems for the real world." description="An independent studio focused on useful technology, thoughtful engineering and outcomes that can be understood." />
        <div className="px-manifesto-body px-reveal"><p>Ideas are easy to present. Useful software is harder to build.</p>
          <p className="px-manifesto-emphasis">We bring product thinking, engineering and emerging technology together to turn complex problems into <span>clear, working solutions.</span></p>
          <div className="px-principles">
            <div><span>01</span><b>Useful by design</b><p>Start with the problem, not the technology.</p></div>
            <div><span>02</span><b>Clarity over noise</b><p>Make systems understandable, not mysterious.</p></div>
            <div><span>03</span><b>Built to evolve</b><p>Build thoughtfully, learn and improve.</p></div>
          </div>
        </div>
      </div></section>
      <section id="products" className="px-section px-products"><div className="px-container">
        <Intro number="02" label="Products" title="Three tools. One standard: proof." description="A growing portfolio of ideas and products across resilience, security and AI-assisted learning. Product status is shown honestly." />
        <div className="px-product-grid">{projects.slice(0, 3).map((project, index) => <article className="px-product-card px-reveal" key={project.code}>
          <div className="px-card-top"><span>0{index + 1} / {project.category}</span><span className="px-status-chip">{project.status}</span></div>
          <div className="px-product-symbol" aria-hidden="true"><span>{index === 0 ? 'R' : index === 1 ? 'K' : 'P'}</span><i /></div>
          <h3>{project.name}</h3><p>{project.description}</p><ul className="px-tags">{project.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
          <div className="px-card-bottom">{project.href ? <a href={project.href} target="_blank" rel="noreferrer">View repository <ArrowUpRight size={15} /></a> : <span className="px-private-label"><ShieldCheck size={13} /> Project details shared selectively</span>}<span className="px-card-index">PX / {project.code}</span></div>
        </article>)}</div>
        <p className="px-footnote">Product descriptions reflect current project scope. Availability and release status may change as development progresses.</p>
      </div></section>
      <section id="agents" className="px-section px-agents"><div className="px-container">
        <Intro number="03" label="AI agents" title="Agents that work while you don't." description="We explore task-focused AI systems that connect reasoning with tools, workflows and human oversight." />
        <div className="px-agent-layout px-reveal">
          <div className="px-agent-visual"><div className="px-agent-visual-head"><span>AGENT NETWORK / CONCEPT</span><span className="px-live-indicator">● MODEL FLOW</span></div>
            <svg className="px-agent-lines" viewBox="0 0 600 420" role="img" aria-label="Illustration of connected AI agent nodes">
              <g fill="none" stroke="currentColor" strokeWidth="1"><path d="M300 210 L150 105 L80 230 L190 330 L300 210 L450 105 L520 230 L410 330 Z" /><path d="M150 105 L450 105 M80 230 L520 230 M190 330 L410 330 M150 105 L190 330 M450 105 L410 330" strokeDasharray="4 8" /><path d="M300 210 L300 55 M300 210 L300 365" /></g>
              <g className="px-agent-nodes"><circle cx="300" cy="210" r="33" className="px-node-main" /><circle cx="150" cy="105" r="11" /><circle cx="450" cy="105" r="11" /><circle cx="80" cy="230" r="8" /><circle cx="520" cy="230" r="8" /><circle cx="190" cy="330" r="10" /><circle cx="410" cy="330" r="10" /><circle cx="300" cy="55" r="6" /><circle cx="300" cy="365" r="6" /></g>
              <g className="px-agent-pulse"><circle cx="300" cy="210" r="55" /><circle cx="300" cy="210" r="78" /></g>
            </svg>
            <div className="px-agent-legend"><span><i /> Reasoning</span><span><i /> Tools</span><span><i /> Human review</span></div>
          </div>
          <div className="px-agent-workflow"><div className="px-workflow-title"><span>HOW A TASK MOVES</span><span>01 — 04</span></div>
            {agentSteps.map(step => <div className="px-workflow-step" key={step[0]}><span>{step[0]}</span><div><b>{step[1]}</b><p>{step[2]}</p></div><ArrowUpRight size={15} /></div>)}
            <p className="px-agent-note">Illustrative workflow. Actual agent behaviour depends on the task, connected tools and permissions.</p>
          </div>
        </div>
      </div></section>
      <section id="services" className="px-section px-services"><div className="px-container">
        <Intro number="04" label="Services" title="From first idea to production." description="Build with us across the full product journey — from defining the problem to shipping software your team can use." />
        <div className="px-service-grid">{services.map((service, index) => { const Icon = icons[index]; return <a className="px-service-card px-reveal" href="#contact" key={service.no}>
          <div className="px-service-top"><span>{service.no} / SERVICE</span><Icon size={20} strokeWidth={1.4} /></div><h3>{service.title}</h3><p>{service.copy}</p><span className="px-service-link">Discuss a project <ArrowUpRight size={15} /></span>
        </a> })}</div>
      </div></section>
      <section id="work" className="px-section px-work"><div className="px-container">
        <Intro number="05" label="Selected work" title="Shipped, in progress, and in exploration." description="A transparent view of the work taking shape at Pramanix Labs. We distinguish public repositories, private projects and early concepts." />
        <div className="px-work-list">{projects.map(project => <article className="px-work-row px-reveal" key={project.code}>
          <span className="px-work-number">{project.code}</span><div className="px-work-main"><div className="px-work-meta"><span>{project.category}</span><span className="px-work-separator">/</span><span>{project.status}</span></div><h3>{project.name}</h3><p>{project.description}</p><ul className="px-tags">{project.tags.map(tag => <li key={tag}>{tag}</li>)}</ul></div>
          <div className="px-work-action">{project.href ? <a href={project.href} target="_blank" rel="noreferrer" aria-label={'View ' + project.name + ' repository'}><ArrowUpRight size={19} /></a> : <span aria-label="Private or exploratory project"><ShieldCheck size={17} /></span>}</div>
        </article>)}</div>
      </div></section>
      <section className="px-section px-process"><div className="px-container">
        <Intro number="06" label="Our process" title="Imagine. Build. Evolve." description="A clear, collaborative process that keeps the problem, the people using the product and the quality of the result in view." />
        <div className="px-process-grid">
          <article className="px-process-step px-reveal"><span>01 / IMAGINE</span><h3>Find the signal.</h3><p>Understand the problem, define the user and agree on what success should look like before choosing a solution.</p></article>
          <article className="px-process-step px-reveal"><span>02 / BUILD</span><h3>Make it real.</h3><p>Design, engineer and test a focused solution with clear communication at each important decision.</p></article>
          <article className="px-process-step px-reveal"><span>03 / EVOLVE</span><h3>Make it better.</h3><p>Learn from use, refine the experience and plan the next improvements with intention.</p></article>
        </div>
      </div></section>
      <section className="px-section px-proof"><div className="px-container">
        <Intro number="07" label="What we stand for" title="Proof over perception." description="We would rather show what is real than decorate a website with numbers that have not been earned." />
        <div className="px-proof-grid px-reveal">
          <div><span>01</span><b>Transparent progress</b><p>Clear distinctions between shipped work, private development and concepts.</p></div>
          <div><span>02</span><b>Thoughtful engineering</b><p>Technology choices guided by the problem, not by trends alone.</p></div>
          <div><span>03</span><b>Responsible AI</b><p>Defined tasks, visible limits and human oversight where it matters.</p></div>
          <div><span>04</span><b>Long-term thinking</b><p>Systems designed to be understood, maintained and improved.</p></div>
        </div>
      </div></section>
      <section id="about" className="px-section px-about"><div className="px-container">
        <Intro number="08" label="About Pramanix" title="An independent studio with a builder's mindset." description="Pramanix Labs is an independent technology studio based in Pune, India, focused on building practical products and software." />
        <div className="px-about-grid px-reveal"><div className="px-about-mark"><Brand compact /><span>PRAMANIX LABS<br />PUNE, INDIA</span></div>
          <div className="px-about-copy"><p className="px-about-lead">Technology, built with purpose.</p><p>We work across AI, software and digital products — bringing curiosity, careful execution and a willingness to keep learning to every build.</p>
            <div className="px-founder"><span>FOUNDER</span><b>{studio.founder}</b><a href={studio.founderUrl} target="_blank" rel="noreferrer">Connect on LinkedIn <ArrowUpRight size={14} /></a></div>
          </div>
        </div>
      </div></section>
      <section id="contact" className="px-section px-contact"><div className="px-container">
        <div className="px-contact-heading px-reveal"><div className="px-kicker"><span className="px-kicker-line" />09 / START A CONVERSATION</div><h2>Let's build<br /><em>what's next.</em></h2><p>Have a problem worth solving or an idea you want to explore? Tell us what you're working on.</p><a className="px-contact-email" href={'mailto:' + studio.email}>{studio.email} <ArrowUpRight size={16} /></a></div>
        <div className="px-contact-form px-reveal"><InquiryForm /></div>
      </div></section>
    </div>
    <footer className="px-footer"><div className="px-container">
      <div className="px-footer-top"><Brand /><span>Technology, built with purpose.</span><a href="#top">Back to top ↑</a></div>
      <div className="px-footer-bottom"><span>© {new Date().getFullYear()} Pramanix Labs. All rights reserved.</span><div><a href="https://www.linkedin.com/company/pramanix-labs/" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={12} /></a><a href="https://www.instagram.com/pramanixlabs/" target="_blank" rel="noreferrer">Instagram <ArrowUpRight size={12} /></a><a href="https://github.com/manthankro" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={12} /></a></div><span>Independent technology studio · Pune, India</span></div>
    </div></footer>
  </main>
}

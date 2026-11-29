import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowDownRight, ArrowRight, ArrowUpRight, MoveUpRight } from 'lucide-react'
import Header from '../components/Header'
import Brand from '../components/Brand'
import InquiryForm from '../components/InquiryForm'
import { insights, projects as initialProjects, services, studio, type Project } from '../data/content'
import { supabase } from '../lib/supabase'
import { useSeo } from '../lib/useSeo'
import './pramanix-v2.css'

function mergeProjects(rows: Record<string, unknown>[]): Project[] {
  return rows.map(row => {
    const code = String(row.id)
    const base = initialProjects.find(project => project.code === code)
    return {
      ...base,
      name: String(row.name ?? base?.name ?? 'Untitled project'),
      category: String(row.category ?? base?.category ?? 'Project'),
      description: String(row.description ?? base?.description ?? ''),
      status: String(row.status ?? base?.status ?? 'Project'),
      upcoming: Boolean(row.upcoming),
      image_url: (row.image_url as string | null) ?? null,
      image_alt: (row.image_alt as string | null) ?? null,
      tags: base?.tags ?? [],
      source: base?.source ?? (row.upcoming ? 'concept' : 'private'),
      href: base?.href,
      code,
    } satisfies Project
  })
}

function Eyebrow({ children, number }: { children: ReactNode; number?: string }) {
  return <div className="v2-eyebrow"><span className="v2-eyebrow-mark" />{number && <span className="v2-eyebrow-number">{number}</span>}<span>{children}</span></div>
}

function SectionHead({ number, label, title, copy }: { number: string; label: string; title: ReactNode; copy?: string }) {
  return <div className="v2-section-head"><div><Eyebrow number={number}>{label}</Eyebrow><h2>{title}</h2></div>{copy && <p>{copy}</p>}</div>
}

export default function HomePage() {
  const [projects, setProjects] = useState<Project[]>(initialProjects)
  useSeo({ title: 'PramanixLabs — Engineering what comes next', description: 'An independent technology studio building intelligent systems, thoughtful software and security-focused digital products. Based in Pune, India.' })

  useEffect(() => {
    if (!supabase) return
    let active = true
    void (async () => {
      try {
        const { data, error } = await supabase.from('projects').select('*').order('sort_order')
        if (active && !error && data?.length) setProjects(mergeProjects(data))
      } catch { /* Keep the curated local portfolio available. */ }
    })()
    return () => { active = false }
  }, [])

  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>('[data-reveal]')
    if (!('IntersectionObserver' in window)) { nodes.forEach(node => node.classList.add('is-visible')); return }
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target) }
    }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
    nodes.forEach(node => observer.observe(node))
    return () => observer.disconnect()
  }, [projects.length])

  return (
    <div className="pramanix-v2" id="top">
      <a className="v2-skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <section className="v2-hero" aria-labelledby="hero-title">
          <div className="v2-hero-grid" aria-hidden="true" />
          <div className="v2-hero-orbit v2-orbit-one" aria-hidden="true" />
          <div className="v2-hero-orbit v2-orbit-two" aria-hidden="true" />
          <div className="v2-hero-inner">
            <div className="v2-hero-copy">
              <Eyebrow number="INDEPENDENT TECHNOLOGY STUDIO">PUNE · INDIA · WORKING WORLDWIDE</Eyebrow>
              <h1 id="hero-title">Engineering<br /><em>what comes</em><br />next<span className="v2-period">.</span></h1>
              <div className="v2-hero-bottom">
                <p>We design and engineer intelligent systems, thoughtful software and digital products built to solve meaningful problems.</p>
                <div className="v2-hero-actions">
                  <a className="v2-button v2-button-light" href="#work">Explore our work <ArrowUpRight size={16} /></a>
                  <a className="v2-text-link" href="#contact">Start a project <ArrowRight size={15} /></a>
                </div>
              </div>
            </div>
            <div className="v2-object-stage" aria-label="Abstract architectural sculpture inspired by the PramanixLabs monogram">
              <div className="v2-object-halo" /><div className="v2-object-grid" />
              <div className="v2-monolith"><div className="v2-monolith-face" /><div className="v2-monolith-edge" /><div className="v2-monolith-line" /><div className="v2-monolith-reflection" /></div>
              <div className="v2-object-caption"><span>FIG. 001</span><span>FORM / FUNCTION / FUTURE</span></div>
              <div className="v2-object-coordinate">18°31' N<br />73°51' E</div>
            </div>
          </div>
          <div className="v2-hero-meta"><span>PRAMANIXLABS®</span><span>BUILT WITH INTENT.</span><a href="#studio" aria-label="Scroll to studio"><ArrowDownRight size={18} /></a></div>
        </section>

        <section className="v2-intro v2-section" id="studio">
          <div className="v2-intro-aside"><Eyebrow number="01">THE STUDIO</Eyebrow><span className="v2-vertical-note">INDEPENDENT BY DESIGN · ENGINEERED WITH PURPOSE</span></div>
          <div className="v2-intro-main" data-reveal>
            <p className="v2-kicker">A TECHNOLOGY STUDIO FOR WHAT'S NEXT.</p>
            <h2>Good technology<br />does more than <em>work.</em><br /><span>It moves things forward.</span></h2>
            <div className="v2-intro-foot"><p>PramanixLabs is an independent technology studio exploring the intersection of AI, software engineering and digital security. We turn ambitious ideas into useful, considered products — with clarity at every stage.</p><a className="v2-text-link" href="#capabilities">Discover our approach <ArrowUpRight size={15} /></a></div>
          </div>
          <div className="v2-intro-mark" aria-hidden="true"><span /></div>
        </section>

        <section className="v2-capabilities v2-section" id="capabilities">
          <div className="v2-container">
            <SectionHead number="02" label="WHAT WE DO" title={<>Built around<br /><em>the problem.</em></>} copy="From a focused product build to a connected digital system, we bring product thinking and engineering discipline to every engagement." />
            <div className="v2-capability-list">
              {services.map(service => <a className="v2-capability" href="#contact" key={service.no} data-reveal><span className="v2-capability-no">{service.no}</span><span className="v2-capability-title">{service.title}</span><span className="v2-capability-copy">{service.copy}</span><span className="v2-capability-mark">{service.mark}</span><ArrowUpRight className="v2-capability-arrow" size={19} /></a>)}
            </div>
          </div>
        </section>

        <section className="v2-systems v2-section" id="systems">
          <div className="v2-container">
            <SectionHead number="03" label="PRODUCT SYSTEMS" title={<>Three lenses.<br /><em>One standard.</em></>} copy="A developing family of systems exploring autonomy, verifiable evidence and structured hindsight. Each product is being shaped with a distinct purpose." />
            <div className="v2-system-grid">
              <article className="v2-system-card v2-system-sentinel" data-reveal><div className="v2-system-top"><span>01 / SENTINEL</span><span>WATCHES</span></div><div className="v2-system-art v2-eye-art"><span className="v2-eye-outer"><i /></span><span className="v2-art-axis" /></div><div className="v2-system-bottom"><div><h3>Sentinel<span>®</span></h3><p>Autonomy, on the record.</p></div><span className="v2-system-state">IN DEVELOPMENT</span></div></article>
              <article className="v2-system-card v2-system-trace" data-reveal><div className="v2-system-top"><span>02 / TRACE</span><span>PROVES</span></div><div className="v2-system-art v2-trace-art"><span className="v2-trace-ring" /><span className="v2-trace-node" /><span className="v2-trace-line" /></div><div className="v2-system-bottom"><div><h3>Trace<span>®</span></h3><p>Truth keeps its receipts.</p></div><span className="v2-system-state">IN DEVELOPMENT</span></div></article>
              <article className="v2-system-card v2-system-blackbox" data-reveal><div className="v2-system-top"><span>03 / BLACKBOX</span><span>REPLAYS</span></div><div className="v2-system-art v2-box-art"><span className="v2-box-glyph">B</span><span className="v2-box-core" /></div><div className="v2-system-bottom"><div><h3>Blackbox<span>®</span></h3><p>Hindsight, in order.</p></div><span className="v2-system-state">IN DEVELOPMENT</span></div></article>
            </div>
            <p className="v2-systems-note"><span className="v2-eyebrow-mark" /> Product names and concepts are presented as works in development. Details will be published as each system is ready to be evaluated.</p>
          </div>
        </section>

        <section className="v2-work v2-section" id="work">
          <div className="v2-container">
            <SectionHead number="04" label="SELECTED WORK" title={<>Ideas made<br /><em>tangible.</em></>} copy="A selection of experiments and products from the studio. We distinguish work in development from public repositories and early concepts." />
            <div className="v2-project-list">
              {projects.map((project, index) => <article className="v2-project" key={project.code} data-reveal>
                <div className="v2-project-number">{project.code}</div>
                <div className="v2-project-main"><div className="v2-project-meta"><span>{project.category}</span><span>{project.status}</span></div><h3>{project.name}</h3><p>{project.description}</p><div className="v2-project-tags">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div></div>
                <div className="v2-project-visual">{project.image_url ? <img src={project.image_url} alt={project.image_alt || project.name} loading="lazy" /> : <div className={'v2-project-emblem v2-project-emblem-' + (index % 4)}><span>{project.name.slice(0, 1)}</span><i /></div>}</div>
                <div className="v2-project-action">{project.href ? <a href={project.href} target="_blank" rel="noreferrer" aria-label={'Explore ' + project.name}><ArrowUpRight size={20} /></a> : <span aria-label="No public project link"><span className="v2-private-dot" /></span>}</div>
              </article>)}
            </div>
            <div className="v2-work-foot"><span>PORTFOLIO / {String(projects.length).padStart(2, '0')} ENTRIES</span><span>STATUS IS SHOWN AS CURRENTLY REPORTED</span></div>
          </div>
        </section>

        <section className="v2-method v2-section" id="process">
          <div className="v2-container">
            <SectionHead number="05" label="HOW WE WORK" title={<>Clear thinking.<br /><em>Careful execution.</em></>} copy="Strong outcomes come from a process that makes decisions visible, keeps scope honest and gives quality the time it needs." />
            <div className="v2-method-grid">
              {[['01','Understand','Start with the people, constraints and problem behind the brief.'],['02','Define','Agree on the outcome, scope, risks and a practical path forward.'],['03','Engineer','Build in deliberate increments with clear technical decisions.'],['04','Validate','Test the experience, edge cases and the result against the brief.'],['05','Deliver','Document the handover and leave a clear path for what comes next.']].map(([no,title,copy]) => <div className="v2-method-step" key={no} data-reveal><span>{no}</span><h3>{title}</h3><p>{copy}</p></div>)}
            </div>
          </div>
        </section>

        <section className="v2-insights v2-section" id="insights">
          <div className="v2-container">
            <SectionHead number="06" label="NOTES FROM THE STUDIO" title={<>Ideas deserve<br /><em>to be examined.</em></>} copy="Perspectives on building products, engineering systems and learning through the work." />
            <div className="v2-insight-grid">{insights.map((item,index) => <article className="v2-insight" key={item.title} data-reveal><div className="v2-insight-top"><span>0{index + 1} / {item.category}</span><span>{item.kind}</span></div><h3>{item.title}</h3><p>{item.copy}</p><span className="v2-insight-rule" /></article>)}</div>
          </div>
        </section>

        <section className="v2-contact v2-section" id="contact">
          <div className="v2-container">
            <div className="v2-contact-heading"><Eyebrow number="07">LET'S BUILD WITH INTENT</Eyebrow><h2>Have something<br /><em>worth building?</em></h2><p>Tell us what you're working on. We'll start with the problem, ask the right questions and explore whether we're the right team to help.</p></div>
            <div className="v2-contact-grid">
              <div className="v2-contact-aside"><span className="v2-contact-index">PRAMANIXLABS / NEW BUSINESS</span><a href={'mailto:' + studio.email}>{studio.email} <ArrowUpRight size={16} /></a><div className="v2-contact-social"><a href={studio.linkedin} target="_blank" rel="noreferrer">LinkedIn <MoveUpRight size={13} /></a><a href={studio.github} target="_blank" rel="noreferrer">GitHub <MoveUpRight size={13} /></a></div><span className="v2-contact-location">{studio.location}</span></div>
              <div className="v2-contact-form"><InquiryForm /></div>
            </div>
          </div>
        </section>
      </main>
      <footer className="v2-footer"><div className="v2-footer-top"><Brand href="#top" /><span>INDEPENDENT TECHNOLOGY STUDIO<br />PUNE · INDIA</span><a href="#top">BACK TO TOP <ArrowUpRight size={14} /></a></div><div className="v2-footer-bottom"><span>© {new Date().getFullYear()} PRAMANIXLABS. ALL RIGHTS RESERVED.</span><span>IMAGINE. BUILD. EVOLVE.</span><span>BUILT WITH INTENT.</span></div></footer>
    </div>
  )
}

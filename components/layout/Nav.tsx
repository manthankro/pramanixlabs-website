"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState } from "react";
import { X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ContactForm } from "@/components/sections/ContactForm";

const PolarityReflexModal = dynamic(
  () =>
    import("@/components/polarity/PolarityReflexModal").then(
      (mod) => mod.PolarityReflexModal
    ),
  { ssr: false }
);

const links = [["/#products", "02 // Systems"], ["/#agents", "03 // Agents"], ["/#services", "04 // Capabilities"], ["/#work", "05 // Labs"], ["/#process", "06 // Process"], ["/#proof", "07 // Proof"], ["/#contact", "08 // Hub"]] as const;

export function Nav() {
  const menuRef = useRef<HTMLDivElement>(null);
  const projectDialogRef = useRef<HTMLDialogElement>(null);
  const polarityTriggerRef = useRef<HTMLButtonElement>(null);
  const [polarityOpen, setPolarityOpen] = useState(false);
  const isOpen = () => Boolean(menuRef.current?.matches(":popover-open"));
  const closeMenu = () => menuRef.current?.hidePopover();
  function openProjectDialog() {
    const dialog = projectDialogRef.current;
    if (!dialog || dialog.open) return;
    closeMenu();
    dialog.showModal();
    window.requestAnimationFrame(() => dialog.querySelector<HTMLInputElement>('input[name="name"]')?.focus());
  }
  function closePolarityModal() {
    setPolarityOpen(false);
    window.requestAnimationFrame(() => polarityTriggerRef.current?.focus());
  }

  function onKey(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key !== "Tab" || !isOpen() || !menuRef.current) return;
    const nodes = Array.from(menuRef.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled])'));
    if (!nodes.length) return;
    const first = nodes[0];
    const lastNode = nodes[nodes.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); lastNode.focus(); }
    else if (!event.shiftKey && document.activeElement === lastNode) { event.preventDefault(); first.focus(); }
  }

  return <header className="site-header">
    <div className="shell nav-inner">
      <Link className="brand-lockup" href="/">
        <Logo className="brand-mark" variant="reverse" aria-hidden="true" />
        <span className="brand-word"><strong>PRAMANIX <span>LABS</span></strong><small>IMAGINE. BUILD. EVOLVE.</small></span>
      </Link>
      <nav className="nav-links" aria-label="Primary navigation">{links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</nav>
      <div className="nav-actions">
        <button className="nav-cta" type="button" onClick={openProjectDialog}>[ START PROJECT <span aria-hidden="true">↗</span> ]</button>
        <button ref={polarityTriggerRef} className="nav-polarity-trigger" data-testid="polarity-trigger" type="button" onClick={() => setPolarityOpen(true)} aria-label="Open Polarity Reflex challenge" aria-expanded={polarityOpen} aria-haspopup="dialog" title="Polarity Reflex"><span aria-hidden="true">[ X ]</span></button>
        <button className="menu-toggle" type="button" popoverTarget="mobile-navigation" popoverTargetAction="toggle" aria-label="Toggle navigation" aria-haspopup="dialog" aria-controls="mobile-navigation"><span/><span/></button>
      </div>
      <div id="mobile-navigation" ref={menuRef} popover="auto" role="dialog" aria-label="Mobile navigation" className="mobile-menu-backdrop">
        <nav className="mobile-panel" aria-label="Mobile navigation" onKeyDown={onKey}>
          <div className="mobile-menu-top"><span className="mono-label">PRAMANIX LABS / NAVIGATION</span><button className="mobile-menu-close" type="button" popoverTarget="mobile-navigation" popoverTargetAction="hide" aria-label="Close navigation">×</button></div>
          <Link href="/#studio" autoFocus onClick={closeMenu}>01 // Studio</Link>
          {links.map(([href, label]) => <Link key={href} href={href} onClick={closeMenu}>{label}</Link>)}
          <button type="button" onClick={openProjectDialog} className="mobile-menu-cta">Start a project ↗</button>
          <div className="mobile-menu-foot"><a href="mailto:pramanixlabs@gmail.com">pramanixlabs@gmail.com</a><span>PUNE, INDIA</span></div>
        </nav>
      </div>
    </div>
    <dialog ref={projectDialogRef} className="project-start-dialog" aria-labelledby="project-dialog-title" onClick={(event) => { if (event.target === event.currentTarget) projectDialogRef.current?.close(); }}>
      <div className="project-dialog-frame">
        <header className="project-dialog-header">
          <div><span>PROJECT ENQUIRY / 01</span><h2 id="project-dialog-title">Start with the problem.</h2></div>
          <button type="button" className="project-dialog-close" aria-label="Close project enquiry" onClick={() => projectDialogRef.current?.close()}><X size={18} aria-hidden="true" /></button>
        </header>
        <p className="project-dialog-intro">Share a little context. We’ll prepare a draft addressed to Pramanix Labs for you to review.</p>
        <ContactForm />
        <p className="project-dialog-foot">No message is sent until you choose Send in your email app.</p>
      </div>
    </dialog>
    {polarityOpen ? <PolarityReflexModal open onClose={closePolarityModal} onProceedToEnquiry={() => { setPolarityOpen(false); openProjectDialog(); }} /> : null}
    <span className="nav-scroll-progress" aria-hidden="true" />
  </header>;
}

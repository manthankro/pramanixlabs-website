"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Loader2 } from "lucide-react";
import { inquiryTopics, studio } from "@/src/data/content";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const scopeCues = ["AI & AI agents", "SaaS products", "Web development", "Automation"] as const;

type Status = "idle" | "sending" | "sent" | "error" | "info";

export function ContactForm() {
  const emailDraftMode = !url || !key;
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [spinnerVisible, setSpinnerVisible] = useState(false);
  const [selectedScopes, setSelectedScopes] = useState<string[]>([]);
  const [draftName, setDraftName] = useState("");
  const [draftEmail, setDraftEmail] = useState("");
  const [draftTopic, setDraftTopic] = useState("");
  const [draftDetails, setDraftDetails] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const payload = {
      name: draftName.trim(),
      email: draftEmail.trim(),
      topic: draftTopic,
      message: [
        draftDetails.trim(),
        selectedScopes.length ? `Areas of interest: ${selectedScopes.join(", ")}` : "",
      ].filter(Boolean).join("\n\n"),
      company_website: String(values.get("company_website") ?? ""),
    };

    if (payload.company_website) return;

    if (!url || !key) {
      const subject = encodeURIComponent(`[PramanixLabs] ${payload.topic} — ${payload.name}`);
      const body = encodeURIComponent([
        `Name: ${payload.name}`,
        `Email: ${payload.email}`,
        `Service: ${payload.topic}`,
        "",
        payload.message,
      ].join("\n"));
      setStatus("info");
      setMessage("Review the email draft in your email app and press Send. If it does not open, email us directly.");
      window.location.href = `mailto:${studio.email}?subject=${subject}&body=${body}`;
      return;
    }

    setStatus("sending");
    setMessage("");
    let spinnerShownAt: number | null = null;
    const spinnerTimer = window.setTimeout(() => {
      spinnerShownAt = performance.now();
      setSpinnerVisible(true);
    }, 300);
    async function finishSending() {
      window.clearTimeout(spinnerTimer);
      if (spinnerShownAt !== null) {
        const remaining = 500 - (performance.now() - spinnerShownAt);
        if (remaining > 0) await new Promise((resolve) => window.setTimeout(resolve, remaining));
      }
      setSpinnerVisible(false);
    }
    try {
      const { createClient } = await import("@supabase/supabase-js");
      const supabase = createClient(url, key);
      const result = await supabase.functions.invoke("submit-inquiry", { body: payload });
      if (result.error || !result.data?.success) {
        await finishSending();
        setStatus("error");
        setMessage("We couldn't send the request. Please try again or email us directly.");
        return;
      }
      await finishSending();
      setStatus("sent");
      setSelectedScopes([]);
      setDraftName("");
      setDraftEmail("");
      setDraftTopic("");
      setDraftDetails("");
      form.reset();
    } catch {
      await finishSending();
      setStatus("error");
      setMessage("We couldn't send the request. Please try again or email us directly.");
    }
  }

  if (status === "sent") {
    return (
      <div className="contact-success" role="status">
        <span>✓</span>
        <h3>Message received.</h3>
        <p>Thanks for writing. Your inquiry is in the studio inbox.</p>
        <button type="button" onClick={() => { setSelectedScopes([]); setStatus("idle"); }}>Send another message</button>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={submit} aria-busy={status === "sending"}>
      <div className="form-row">
        <label>
          <span>Your name</span>
          <input name="name" autoComplete="name" required maxLength={100} placeholder="How should we address you?" value={draftName} onChange={(event) => setDraftName(event.target.value)} />
        </label>
        <label>
          <span>Email address</span>
          <input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@company.com" value={draftEmail} onChange={(event) => setDraftEmail(event.target.value)} />
        </label>
      </div>
      <label>
        <span>Service you need</span>
        <select name="topic" required value={draftTopic} onChange={(event) => setDraftTopic(event.target.value)}>
          <option value="" disabled>Select a service</option>
          {inquiryTopics.map((topic) => <option key={topic}>{topic}</option>)}
        </select>
      </label>
      <fieldset className="scope-cues">
        <legend>What else is in scope? <span>OPTIONAL</span></legend>
        <div className="scope-cue-list">
          {scopeCues.map((cue) => {
            const selected = selectedScopes.includes(cue);
            return (
              <button
                className="scope-cue"
                key={cue}
                type="button"
                aria-pressed={selected}
                onClick={() => setSelectedScopes((current) => selected ? current.filter((item) => item !== cue) : [...current, cue])}
              >
                {selected && <Check size={13} aria-hidden="true" />}
                {cue}
              </button>
            );
          })}
        </div>
        <span className="scope-cue-note" aria-live="polite">
          {selectedScopes.length ? `${selectedScopes.length} selected — included with your project details.` : "Select any additional areas to include them with your project details."}
        </span>
      </fieldset>
      <label>
        <span>Project details</span>
          <textarea name="message" required minLength={10} maxLength={4500} rows={5} placeholder="What are you trying to build or improve? Who will use it, and what would a useful result look like? Include any timing or organization details that would help us respond." value={draftDetails} onChange={(event) => setDraftDetails(event.target.value)} />
      </label>
      <aside className="contact-draft-preview" aria-label="Email draft preview">
        <div className="contact-draft-preview-head"><span>{emailDraftMode ? "EMAIL DRAFT PREVIEW" : "REQUEST PREVIEW"}</span><span>{emailDraftMode ? "REVIEW BEFORE SEND" : "SUBMIT ONLY ON ACTION"}</span></div>
        {emailDraftMode && <p className="contact-draft-subject">Subject: [PramanixLabs] {draftTopic || "Choose a service"} — {draftName.trim() || "Your name"}</p>}
        <div className="contact-draft-summary">
          <span><b>From</b>{draftName.trim() || "Name not entered"}</span>
          <span><b>Reply to</b>{draftEmail.trim() || "Email not entered"}</span>
          <span><b>Service</b>{draftTopic || "No service selected"}</span>
          <span><b>Other areas</b>{selectedScopes.length ? selectedScopes.join(" · ") : "None selected"}</span>
          <span className="contact-draft-details"><b>Details</b>{draftDetails.trim() || "Your project description will appear here."}</span>
        </div>
      </aside>
      <label className="contact-honeypot" aria-hidden="true">
        Company website<input name="company_website" tabIndex={-1} autoComplete="off" />
      </label>
      <div className="form-submit">
        <button className="button button-primary" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending" : "Send project request"} {status === "sending" && spinnerVisible ? <Loader2 className="form-spinner" size={16} aria-hidden="true" /> : status === "sending" ? null : <ArrowUpRight size={16} />}
        </button>
        <p>{url && key ? "Your request goes to the studio inbox. We use your details only to respond." : "No inquiry is sent until you press Send in your email app."}</p>
      </div>
      <p className={`form-message ${status}`} role="status" aria-live="polite">{message}</p>
      {(!url || !key) && (
        <p className="form-privacy">
          Or email <a href={`mailto:${studio.email}`}>{studio.email}</a>. See our <Link href="/legal/privacy">privacy notice</Link>.
        </p>
      )}
    </form>
  );
}

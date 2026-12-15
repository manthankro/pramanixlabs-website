import { pageMetadata } from "@/src/lib/seo";
import { ContactForm } from "@/components/sections/ContactForm";
import { CopyEmailButton } from "@/components/ui/CopyEmailButton";
import { studio } from "@/src/data/content";

export const metadata = pageMetadata(
  "Contact Pramanix Labs",
  "Start a project conversation with Pramanix Labs.",
  "/contact",
);

export default function Contact() {
  return (
    <main id="main-content" className="shell page-shell">
      <p className="eyebrow">06 / START A CONVERSATION</p>
      <h1 className="display">
        Tell us what
        <br />
        you&apos;re building.
      </h1>
      <p className="lead">
        Have a problem worth solving or an idea you want to explore? Tell us what you&apos;re working on.
      </p>
      <div className="mt-8 contact-email-row">
        <a className="button" href={"mailto:" + studio.email}>
          {studio.email} ↗
        </a>
        <CopyEmailButton />
      </div>
      <div className="standalone-contact">
        <ContactForm />
      </div>
    </main>
  );
}

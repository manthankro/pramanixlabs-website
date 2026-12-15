import { pageMetadata } from "@/src/lib/seo";

export const metadata = pageMetadata(
  "Terms of use",
  "The terms that apply when you use the Pramanix Labs website and contact the studio.",
  "/legal/terms",
);

export default function Terms() {
  return (
    <main id="main-content" className="shell page-shell">
      <p className="eyebrow">LEGAL / 02</p>
      <h1 className="display">Terms of use.</h1>
      <p className="lead">
        These terms apply when you visit this website or contact Pramanix Labs through it. Please read them before
        you use the site.
      </p>
      <p className="legal-updated">Last updated: 14 December 2026</p>

      <div className="legal-copy">
        <h2>About this website</h2>
        <p>
          This site presents Pramanix Labs, an independent technology studio in Pune, India, and the products and
          services the studio is building. The content is for general information. Descriptions of projects in
          development, in controlled evaluation or in exploration are not promises that a product is available, and
          nothing on this site is an offer or a binding quotation.
        </p>

        <h2>Enquiries</h2>
        <p>
          Sending an enquiry does not create a contract or a client relationship. A project starts only after both
          sides agree on written scope and terms. Please do not send confidential material in a first enquiry;
          agree on confidentiality with us first if your project needs it.
        </p>

        <h2>Acceptable use</h2>
        <p>You agree not to:</p>
        <ul>
          <li>use the site for an unlawful purpose or to harm another person;</li>
          <li>attempt to gain unauthorised access to the site, its servers or its data;</li>
          <li>interfere with the site, overload it, or use automated tools to scrape or probe it without permission;</li>
          <li>send false, abusive or misleading enquiries, or another person&apos;s information without their consent.</li>
        </ul>

        <h2>Intellectual property</h2>
        <p>
          The site design, text, marks and original artwork belong to Pramanix Labs unless stated otherwise. You may
          read the site and share links to it. You may not copy substantial parts and present them as your own
          without written permission. Public code repositories linked from this site carry their own licence terms.
        </p>

        <h2>Third-party links</h2>
        <p>
          The site links to external services such as GitHub, LinkedIn and Instagram. We do not control those
          services and are not responsible for their content, availability or privacy practices.
        </p>

        <h2>Availability and warranties</h2>
        <p>
          We aim to keep the site accurate and available, but we provide it as it is. To the extent permitted by
          law, we make no warranty that the site will be uninterrupted, error-free or complete, or that information
          on it is suitable for a particular purpose.
        </p>

        <h2>Limitation of liability</h2>
        <p>
          To the extent permitted by law, Pramanix Labs is not liable for indirect or consequential loss, or for
          loss arising from your use of, or reliance on, this website. Nothing in these terms limits liability that
          cannot be limited under applicable law.
        </p>

        <h2>Governing law</h2>
        <p>
          These terms are governed by the laws of India. Disputes relating to this website are subject to the
          jurisdiction of the courts in Pune, Maharashtra.
        </p>

        <h2>Changes to these terms</h2>
        <p>
          We may update these terms when the site or our work changes. The date at the top shows the latest
          version. Continued use of the site after an update means you accept the revised terms.
        </p>

        <h2>Contact</h2>
        <p>
          Questions about these terms: <a href="mailto:pramanixlabs@gmail.com">pramanixlabs@gmail.com</a>. Pramanix
          Labs, Pune, Maharashtra, India.
        </p>
      </div>
    </main>
  );
}

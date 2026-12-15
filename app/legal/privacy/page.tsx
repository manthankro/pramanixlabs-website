import { pageMetadata } from "@/src/lib/seo";

export const metadata = pageMetadata(
  "Privacy policy",
  "How Pramanix Labs handles the information you share through this website and by email.",
  "/legal/privacy",
);

export default function Privacy() {
  return (
    <main id="main-content" className="shell page-shell">
      <p className="eyebrow">LEGAL / 01</p>
      <h1 className="display">Privacy policy.</h1>
      <p className="lead">
        This policy explains what information Pramanix Labs receives through this website, why we use it and the
        choices you have. It describes the site as it works today.
      </p>
      <p className="legal-updated">Last updated: 14 December 2026</p>

      <div className="legal-copy">
        <h2>Who we are</h2>
        <p>
          Pramanix Labs is an independent technology studio based in Pune, India. For any question about this
          policy or your information, write to <a href="mailto:pramanixlabs@gmail.com">pramanixlabs@gmail.com</a>.
        </p>

        <h2>Information you choose to share</h2>
        <p>
          When you use the enquiry form, you can enter your name, email address, the service you need, optional
          areas of interest and your project details. We use these details only to read your enquiry, reply to you
          and keep a record of the conversation.
        </p>
        <p>
          The form has two delivery paths. If online delivery is available, the message is stored in a private
          studio inbox hosted with Supabase. If online delivery is not available, the form opens a draft in your
          own email app and nothing reaches us until you press Send. Emails you send to the studio address arrive
          in our mailbox in the same way.
        </p>
        <p>
          Please do not send passwords, financial details, health information or other sensitive personal data
          through the form or by email.
        </p>

        <h2>Technical information</h2>
        <p>
          Our hosting provider may keep standard server logs, such as an IP address, browser type and the time of a
          request, to run the site and protect it from abuse. This site does not use advertising or analytics
          cookies, and we do not build profiles of visitors.
        </p>

        <h2>How we use and share information</h2>
        <p>
          We use the information you share to answer your enquiry, discuss a possible project and keep necessary
          business records. We do not sell your information. We share it only with service providers that host the
          website or the enquiry inbox, or when the law requires it.
        </p>

        <h2>How long we keep it</h2>
        <p>
          We keep enquiries only for as long as needed to respond and to maintain ordinary business records. When
          that need ends, we delete the information or remove the parts that identify you.
        </p>

        <h2>Your choices</h2>
        <p>
          You can ask us to confirm what information we hold about you, correct it, or delete it. Send the request
          from the email address you used, or tell us enough to find the record. We will respond within a reasonable
          time. You can also choose not to use the form and contact us directly by email.
        </p>

        <h2>Security</h2>
        <p>
          We use reasonable technical and organisational measures to protect the information we hold. No website,
          email service or storage system is completely secure, so we cannot promise absolute security.
        </p>

        <h2>Children</h2>
        <p>
          This website is intended for businesses and adults. It is not directed at children, and we do not
          knowingly collect information from them.
        </p>

        <h2>Changes to this policy</h2>
        <p>
          We may update this policy when the site or our practices change. The date at the top shows the latest
          version. Material changes will be described on this page.
        </p>

        <h2>Contact</h2>
        <p>
          Questions about this policy or your information:{" "}
          <a href="mailto:pramanixlabs@gmail.com">pramanixlabs@gmail.com</a>. Pramanix Labs, Pune, Maharashtra,
          India.
        </p>
      </div>
    </main>
  );
}

import type { Metadata } from "next";
import { studio } from "@/src/data/content";
import { siteUrl } from "@/src/lib/seo";

const profileUrl = new URL("/manthan-lonkar", siteUrl).toString();

export const metadata: Metadata = {
  title: "Manthan Lonkar — Founder of Pramanix Labs",
  description:
    "Manthan Lonkar is the founder of Pramanix Labs, an independent technology studio in Pune, India, exploring AI, cybersecurity and software development.",
  alternates: { canonical: profileUrl },
  openGraph: {
    type: "profile",
    title: "Manthan Lonkar — Founder of Pramanix Labs",
    description:
      "Founder of Pramanix Labs | BCS student | Interested in AI, cybersecurity and technology innovation.",
    url: profileUrl,
    siteName: "Pramanix Labs",
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Manthan Lonkar — Founder of Pramanix Labs",
    description:
      "Founder of Pramanix Labs | BCS student | Interested in AI, cybersecurity and technology innovation.",
    images: ["/opengraph-image"],
  },
};

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${profileUrl}#person`,
  name: "Manthan Lonkar",
  url: profileUrl,
  jobTitle: "Founder",
  worksFor: { "@id": `${siteUrl}/#organization` },
  alumniOf: undefined,
  sameAs: [
    studio.founderUrl,
    "https://github.com/manthankro",
  ],
  description:
    "Manthan Lonkar is the founder of Pramanix Labs, an independent technology studio based in Pune, India. He is a BCS student interested in artificial intelligence, cybersecurity and software development.",
};

const profilePage = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": `${profileUrl}#profilepage`,
  url: profileUrl,
  name: "Manthan Lonkar — Founder of Pramanix Labs",
  mainEntity: { "@id": `${profileUrl}#person` },
  isPartOf: { "@id": `${siteUrl}/#website` },
};

export default function FounderProfilePage() {
  return (
    <main id="main-content" className="shell page-shell founder-profile">
      <p className="eyebrow">FOUNDER PROFILE / PRAMANIX LABS</p>
      <h1 className="display">Manthan<br />Lonkar<span className="founder-period">.</span></h1>
      <p className="founder-role">Founder, Pramanix Labs</p>
      <p className="lead">
        Manthan Lonkar is the founder of Pramanix Labs, an independent technology
        studio based in Pune, India. He is a BCS student with an interest in
        artificial intelligence, cybersecurity and software development.
      </p>
      <section className="founder-profile-details" aria-labelledby="about-manthan">
        <div>
          <span className="mono-label">ABOUT</span>
          <h2 id="about-manthan">Building ideas into useful technology.</h2>
          <p>
            Through Pramanix Labs, Manthan explores technology-led products and
            practical software solutions. His interests include AI systems,
            digital security and creating tools that address real-world needs.
          </p>
        </div>
        <div>
          <span className="mono-label">CURRENT ROLE</span>
          <h2>Founder</h2>
          <p>Pramanix Labs · Pune, Maharashtra, India</p>
          <a href={studio.linkedin} target="_blank" rel="noreferrer">Visit Pramanix Labs ↗</a>
        </div>
      </section>
      <nav className="founder-links" aria-label="Manthan Lonkar's public profiles">
        <a href={studio.founderUrl} target="_blank" rel="noreferrer">LinkedIn ↗</a>
        <a href="https://github.com/manthankro" target="_blank" rel="noreferrer">GitHub ↗</a>
        <a href={studio.linkedin} target="_blank" rel="noreferrer">Pramanix Labs ↗</a>
      </nav>
      <p className="founder-note">
        This page provides professional information published by Pramanix Labs.
      </p>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profilePage) }}
      />
    </main>
  );
}

import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { ScrollMotion } from "@/components/motion/ScrollMotion";
import { RouteTransition } from "@/components/motion/RouteTransition";
import { WebGLStage } from "@/components/webgl/WebGLStage";
import { siteUrl } from "@/src/lib/seo";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--font-instrument", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Pramanix Labs — Intelligence, made provable.", template: "%s · Pramanix Labs" },
  description: "An independent technology studio in Pune building AI agents, digital products and custom software.",
  alternates: { canonical: "/" },
  openGraph: { type: "website", locale: "en_IN", siteName: "Pramanix Labs", images: ["/opengraph-image"] },
  twitter: { card: "summary_large_image", images: ["/opengraph-image"] },
  // Non-production deployments stay out of search results. Set VERCEL_ENV=production for the public site.
  robots:
    process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production"
      ? { index: false, follow: false }
      : { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#080B10", colorScheme: "dark" };

const org = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${siteUrl}/#organization`,
  name: "Pramanix Labs",
  founder: { "@id": `${siteUrl}/manthan-lonkar#person` },
  url: siteUrl,
  email: "pramanixlabs@gmail.com",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Pune",
    addressRegion: "Maharashtra",
    addressCountry: "IN",
  },
  sameAs: [
    "https://www.linkedin.com/company/pramanix-labs/",
    "https://www.instagram.com/pramanixlabs/",
    "https://github.com/manthankro",
    "https://github.com/manthankro/pramanixlabs-website",
    "https://github.com/manthankro/pramanix-ai",
  ],
};

const website = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${siteUrl}/#website`,
  name: "Pramanix Labs",
  url: siteUrl,
  inLanguage: "en-IN",
  description: "An independent technology studio in Pune, India, building AI agents, digital products and custom software.",
  publisher: { "@type": "Organization", name: "Pramanix Labs", url: siteUrl },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={geist.variable + " " + mono.variable + " " + serif.variable}
    >
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <SmoothScroll>
          <Nav />
          <ScrollMotion />
          <RouteTransition>{children}</RouteTransition>
          <Footer />
        </SmoothScroll>
        <WebGLStage />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(website) }} />
      </body>
    </html>
  );
}

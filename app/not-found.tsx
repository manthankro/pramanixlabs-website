import type { Metadata } from "next";
import Link from "next/link";
import { NotFoundPhysics } from "@/components/sections/NotFoundPhysics";
import { pageMetadata } from "@/src/lib/seo";

export const metadata: Metadata = {
  ...pageMetadata("Page not found", "The page you requested could not be found. Return to Pramanix Labs.", "/404"),
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main id="main-content" className="shell page-shell not-found-page">
      <NotFoundPhysics />
      <div className="not-found-copy">
        <p className="eyebrow">404 / PAGE NOT FOUND</p>
        <h1 className="display">This path<br />doesn&apos;t exist.</h1>
        <p className="lead">The page may have moved, or the address may be incorrect.</p>
        <Link className="button" href="/">Return to the studio ↗</Link>
      </div>
    </main>
  );
}

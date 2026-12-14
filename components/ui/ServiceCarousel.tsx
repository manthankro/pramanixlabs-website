import Link from "next/link";
import { services } from "@/src/data/content";

export function ServiceCarousel() {
  const [featured, ...otherServices] = services;
  if (!featured) return null;

  return (
    <section className="service-explorer service-directory" aria-label="Explore our services">
      <div className="capability-feature">
        <div className="capability-feature-art" aria-hidden="true">
          <span className="capability-node node-input">CONTEXT</span><i/><span className="capability-node node-reason">REASON</span><i/><span className="capability-node node-review">HUMAN REVIEW</span>
          <small>ILLUSTRATIVE WORKFLOW / NO LIVE EXECUTION</small>
        </div>
        <div className="capability-feature-copy">
          <span>{featured.no} / FEATURED CAPABILITY</span>
          <h3>{featured.title}</h3>
          <p>{featured.copy}</p>
          <Link href="/#contact">Discuss an AI project <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
      <div className="service-directory-list" aria-label="Other capabilities">
        {otherServices.map((service) => (
          <details className="directory-entry" key={service.no}>
            <summary>
              <span className="directory-number">{service.no}</span>
              <span className="directory-name">{service.title}</span>
              <span className="directory-toggle" aria-hidden="true" />
            </summary>
            <div className="directory-detail">
              <p>{service.copy}</p>
              <Link href="/#contact">Discuss this service <span aria-hidden="true">↗</span></Link>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";

type ProductDeviceFlipProps = {
  name: string;
  category: string;
  status: string;
  description: string;
  tags: string[];
};

export function ProductDeviceFlip({ name, category, status, description, tags }: ProductDeviceFlipProps) {
  const [flipped, setFlipped] = useState(false);

  return (
    <section className={`product-device-wrap${flipped ? " is-flipped" : ""}`} aria-label={`${name} project details`}>
      <div className="product-device" data-testid="product-device">
        <div className="product-device-face product-device-front" aria-hidden={flipped} inert={flipped}>
          <span className="mono-label">PRAMANIX LABS / {category.toUpperCase()}</span>
          <div className="product-device-screen">
            <span className="device-status"><i aria-hidden="true" />{status}</span>
            <strong>{name}</strong>
            <p>{description}</p>
            <div className="product-tags">{tags.map(tag => <span key={tag}>{tag}</span>)}</div>
          </div>
          <button type="button" onClick={() => setFlipped(true)} aria-pressed={flipped}>
            View project details <span aria-hidden="true">↻</span>
          </button>
        </div>
        <div className="product-device-face product-device-back" aria-hidden={!flipped} inert={!flipped}>
          <span className="mono-label">CURRENT PROJECT RECORD</span>
          <h2>{name}</h2>
          <p>{description}</p>
          <dl>
            <div><dt>Category</dt><dd>{category}</dd></div>
            <div><dt>Availability</dt><dd>{status}</dd></div>
          </dl>
          <button type="button" onClick={() => setFlipped(false)} aria-pressed={flipped}>
            Back to overview <span aria-hidden="true">↻</span>
          </button>
        </div>
      </div>
      <p className="product-device-note">A project overview based on the current published record, not a product interface preview.</p>
    </section>
  );
}

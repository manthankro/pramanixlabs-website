import type { CSSProperties } from "react";

const WORDMARK = "PRAMANIX LABS";

/** Visible text remains available to assistive technology and without motion. */
export function ParticleWordmark() {
  return (
    <span className="mark-wordmark" role="img" aria-label="Pramanix Labs">
      <span className="wordmark-letters" aria-hidden="true">
        {Array.from(WORDMARK).map((character, index) => (
          <span className="wordmark-letter" key={`${character}-${index}`} style={{ "--letter-delay": `${index * 18}ms` } as CSSProperties}>{character === " " ? "\u00a0" : character}</span>
        ))}
      </span>
      <span className="wordmark-particles" aria-hidden="true">
        {Array.from(WORDMARK).flatMap((character, index) => character === " " ? [] : [0, 1, 2].map((particle) => (
          <i className="wordmark-particle" key={`${index}-${particle}`} data-particle={particle} style={{
            left: `${(index / (WORDMARK.length - 1)) * 100}%`,
            "--particle-delay": `${index * 15 + particle * 28}ms`,
            "--scatter-x": `${((index * 7 + particle * 13) % 43) - 21}px`,
            "--scatter-y": `${-8 - ((index + particle * 3) % 6) * 5}px`,
          } as CSSProperties} />
        )))}
      </span>
      <span className="wordmark-drift" aria-hidden="true">
        {Array.from(WORDMARK).flatMap((character, index) => character === " " ? [] : [0, 1].map((particle) => (
          <i className="wordmark-drift-dot" key={`${index}-${particle}`} style={{
            left: `${(index / (WORDMARK.length - 1)) * 100}%`,
            "--drift-x": `${((index * 9 + particle * 17) % 37) - 18}px`,
            "--drift-y": `${-10 - ((index * 2 + particle * 5) % 9) * 3}px`,
          } as CSSProperties} />
        )))}
      </span>
    </span>
  );
}

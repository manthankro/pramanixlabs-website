const GRID_POSITIONS = Array.from({ length: 15 }, (_, index) => 40 + index * 65);

type MotionLine = {
  axis: "x" | "y";
  position: number;
  index: number;
  mode: "forward" | "reverse" | "pulse";
  duration: number;
  delay: number;
};

const MOTION_LINES: MotionLine[] = GRID_POSITIONS.flatMap((position, index) => [
  {
    axis: "x" as const,
    position,
    index,
    mode: (["forward", "reverse", "pulse"] as const)[index % 3],
    duration: 13 + (index * 7) % 11,
    delay: -((index * 2.17) % (13 + (index * 7) % 11)),
  },
  {
    axis: "y" as const,
    position,
    index,
    mode: (["reverse", "pulse", "forward"] as const)[index % 3],
    duration: 15 + (index * 5) % 13,
    delay: -((index * 3.31 + 1.4) % (15 + (index * 5) % 13)),
  },
]);

/** A quiet, animated blueprint grid; the underlying lines stay visible without motion. */
export function AnimatedGrid() {
  return (
    <div className="animated-grid" aria-hidden="true">
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" focusable="false">
        <g className="animated-grid-base">
          {GRID_POSITIONS.map((position) => (
            <g key={position}>
              <line x1={position} x2={position} y1="0" y2="1000" />
              <line x1="0" x2="1000" y1={position} y2={position} />
            </g>
          ))}
        </g>
        <g className="animated-grid-motion">
          {MOTION_LINES.map((line) => {
            const style = {
              animationDelay: `${line.delay}s`,
              animationDuration: `${line.duration}s`,
            };
            return line.axis === "x" ? (
              <line
                key={`x-${line.position}`}
                className={`animated-grid-line is-${line.axis} is-${line.mode}`}
                x1={line.position}
                x2={line.position}
                y1="0"
                y2="1000"
                style={style}
              />
            ) : (
              <line
                key={`y-${line.position}`}
                className={`animated-grid-line is-${line.axis} is-${line.mode}`}
                x1="0"
                x2="1000"
                y1={line.position}
                y2={line.position}
                style={style}
              />
            );
          })}
        </g>
      </svg>
      <div className="animated-grid-beams" aria-hidden="true">
        {MOTION_LINES.map((line) => {
          const style = {
            left: line.axis === "x" ? `${(line.position / 1000) * 100}%` : "0%",
            top: line.axis === "y" ? `${(line.position / 1000) * 100}%` : "0%",
            animationDelay: `${line.delay}s`,
            animationDuration: `${line.duration}s`,
          } satisfies CSSProperties;
          return (
            <span
              key={`beam-${line.axis}-${line.position}`}
              className={`animated-grid-beam is-${line.axis} is-${line.mode}`}
              style={style}
            />
          );
        })}
      </div>
    </div>
  );
}
import type { CSSProperties } from "react";

import { useId } from "react";
import { cn } from "@/lib/utils";
import { ToneBadge } from "./tone-badge";

type GeneratedCoverProps = {
  /** Teinte de départ du dégradé, de 0 à 360. */
  hue: number;
  /** Fait varier la position des points pour deux couvertures de même teinte. */
  seed?: number;
  label?: string;
  className?: string;
};

const DOT_COUNT = 14;
const LINE_COUNT = 8;

// Position pseudo-aléatoire mais stable, en pourcentage (maquette, fonction cover()).
function point(index: number, seed: number) {
  return { x: (index * 37 + seed * 53) % 100, y: (index * 61 + seed * 29) % 100 };
}

const indexes = (count: number) => Array.from({ length: count }, (_, index) => index);

export function GeneratedCover({ hue, seed = 1, label, className }: Readonly<GeneratedCoverProps>) {
  const gradientId = useId();

  return (
    <div className={cn("relative flex aspect-[2/1] items-end p-3.5", className)}>
      <svg aria-hidden className="absolute inset-0 size-full" preserveAspectRatio="none">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={`hsl(${hue} 55% 24%)`} />
            <stop offset="1" stopColor={`hsl(${(hue + 30) % 360} 50% 34%)`} />
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${gradientId})`} />
        {indexes(LINE_COUNT).map((index) => {
          const from = point(index, seed);
          const to = point(index + 1, seed);
          return (
            <line
              key={`line-${index}`}
              x1={`${from.x}%`}
              y1={`${from.y}%`}
              x2={`${to.x}%`}
              y2={`${to.y}%`}
              stroke="rgb(255 255 255 / 0.14)"
            />
          );
        })}
        {indexes(DOT_COUNT).map((index) => {
          const { x, y } = point(index, seed);
          return (
            <circle
              key={`dot-${index}`}
              cx={`${x}%`}
              cy={`${y}%`}
              r={1.5 + (index % 3)}
              fill="rgb(255 255 255 / 0.35)"
            />
          );
        })}
      </svg>
      {label && (
        <ToneBadge tone="solid" className="relative">
          {label}
        </ToneBadge>
      )}
    </div>
  );
}

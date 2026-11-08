import { useTranslations } from "next-intl";
import { GUINEA_PATH, MAP_HEIGHT, MAP_WIDTH, project } from "../guinea-outline";
import type { Presence } from "../presence";

const MARGIN = 12;

/** Carte de la Guinée du hero, avec les villes où la communauté est présente. */
export function GuineaMap({ places }: Readonly<{ places: readonly Presence[] }>) {
  const t = useTranslations("Home.map");
  const names = places.map((place) => place.name);

  return (
    <div className="relative mx-auto w-full max-w-[500px]">
      <svg
        role="img"
        aria-label={t("label", { places: names.join(", ") })}
        viewBox={`${-MARGIN} ${-MARGIN} ${MAP_WIDTH + 2 * MARGIN} ${MAP_HEIGHT + 2 * MARGIN}`}
        className="w-full"
      >
        <path
          d={GUINEA_PATH}
          fill="var(--primary)"
          fillOpacity="0.07"
          stroke="var(--primary)"
          strokeOpacity="0.55"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {places.map((place) => {
          const { x, y } = project(place.lon, place.lat);
          return (
            <g key={place.id}>
              <circle cx={x} cy={y} r="13" fill="var(--primary)" fillOpacity="0.2" />
              <circle cx={x} cy={y} r="5.5" fill="var(--primary)" />
              <text x={x + 12} y={y + 5} fill="var(--foreground)" fontSize="15" fontWeight="600">
                {place.name}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

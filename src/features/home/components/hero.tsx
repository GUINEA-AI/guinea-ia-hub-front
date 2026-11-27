import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/common/button-link";
import { Container } from "@/components/common/container";
import { presences } from "../presence";
import { GuineaMap } from "./guinea-map";

// Motif de réseau décoratif (maquette ligne 625) : points fixes, reliés quand ils sont proches.
const NODES = [
  [62, 18],
  [78, 34],
  [70, 60],
  [88, 72],
  [55, 82],
  [92, 14],
  [66, 40],
  [82, 52],
] as const;
const MAX_LINK_DISTANCE = 26;

export const NETWORK_LINKS = NODES.flatMap((from, index) =>
  NODES.slice(index + 1)
    .filter((to) => Math.hypot(from[0] - to[0], from[1] - to[1]) < MAX_LINK_DISTANCE)
    .map((to) => ({ id: `${from.join("-")}_${to.join("-")}`, from, to })),
);

function HeroNetwork() {
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 size-full opacity-50">
      {NETWORK_LINKS.map(({ id, from, to }) => (
        <line
          key={id}
          x1={`${from[0]}%`}
          y1={`${from[1]}%`}
          x2={`${to[0]}%`}
          y2={`${to[1]}%`}
          stroke="var(--primary)"
          strokeOpacity="0.16"
        />
      ))}
      {NODES.map(([x, y]) => (
        <circle
          key={`${x}-${y}`}
          cx={`${x}%`}
          cy={`${y}%`}
          r="3"
          fill="var(--primary)"
          fillOpacity="0.3"
        />
      ))}
    </svg>
  );
}

/**
 * Hero de l'accueil. `children` reçoit la ligne du prochain rendez-vous : sous les boutons sur
 * grand écran, sous la carte sur mobile.
 */
export function Hero({ children }: Readonly<{ children: React.ReactNode }>) {
  const t = useTranslations("Home.hero");

  return (
    <section className="bg-hero relative overflow-hidden border-b">
      <HeroNetwork />
      <Container className="relative grid gap-x-12 gap-y-8 py-10 lg:grid-cols-2 lg:gap-y-7 lg:py-12">
        <div className="lg:self-end">
          <h1 className="text-[clamp(32px,5vw,52px)] leading-[1.1] font-extrabold tracking-[-0.025em] text-balance">
            {t("title")}
          </h1>
          <p className="text-muted-foreground mt-[18px] max-w-[560px] text-lg">{t("lead")}</p>
          <div className="mt-[30px] flex flex-wrap gap-2.5">
            <ButtonLink href="/a-propos">{t("discover")}</ButtonLink>
            <ButtonLink href="/evenements" variant="outline">
              {t("agenda")}
            </ButtonLink>
          </div>
        </div>
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
          <GuineaMap places={presences} />
        </div>
        <div className="lg:col-start-1 lg:row-start-2">{children}</div>
      </Container>
    </section>
  );
}

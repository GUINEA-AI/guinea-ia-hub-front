import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/common/button-link";
import { Container } from "@/components/common/container";
import { Eyebrow } from "@/components/common/eyebrow";
import { VALUE_KEYS } from "@/config/values";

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
          stroke="rgb(127 224 174 / 0.22)"
        />
      ))}
      {NODES.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={`${x}%`} cy={`${y}%`} r="3" fill="rgb(127 224 174 / 0.5)" />
      ))}
    </svg>
  );
}

/** Hero de l'accueil. `children` reçoit la carte du prochain rendez-vous. */
export function Hero({ children }: Readonly<{ children: React.ReactNode }>) {
  const t = useTranslations("Home.hero");
  const tValues = useTranslations("Values");

  return (
    <section className="bg-hero text-hero-ink relative overflow-hidden">
      <HeroNetwork />
      <Container className="grid items-center gap-8 py-11 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 lg:pt-16 lg:pb-18">
        <div className="relative">
          <Eyebrow className="text-hero-accent">{t("eyebrow")}</Eyebrow>
          <h1 className="mt-3.5 text-[clamp(32px,5vw,54px)] leading-[1.1] font-extrabold tracking-[-0.025em] text-balance text-white">
            {t.rich("title", {
              em: (chunks) => <em className="text-hero-accent not-italic">{chunks}</em>,
            })}
          </h1>
          <p className="text-hero-muted mt-[18px] max-w-[560px] text-lg">{t("lead")}</p>
          <div className="mt-[30px] flex flex-wrap gap-2.5">
            <ButtonLink href="/a-propos" variant="on-dark">
              {t("discover")}
            </ButtonLink>
            <ButtonLink href="/evenements" variant="on-dark-outline">
              {t("agenda")}
            </ButtonLink>
          </div>
          <ul aria-label={t("principles")} className="mt-7 flex flex-wrap gap-2">
            {VALUE_KEYS.map((key) => (
              <li
                key={key}
                className="text-hero-muted rounded-full border border-white/18 px-2.5 py-[5px] font-mono text-[11.5px] tracking-[0.06em] uppercase"
              >
                {tValues(`${key}.title`)}
              </li>
            ))}
          </ul>
        </div>
        {children}
      </Container>
    </section>
  );
}

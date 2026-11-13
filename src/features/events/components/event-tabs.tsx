import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { eventsHref, type EventPeriod } from "../period";

const PERIODS: readonly EventPeriod[] = ["upcoming", "past"];

type EventTabsProps = {
  active: EventPeriod;
  counts: Readonly<Record<EventPeriod, number>>;
};

// Des liens plutôt qu'un tablist : chaque onglet a son URL, se partage et suit le bouton Retour.
// L'onglet actif est souligné, comme le lien actif du header.
export function EventTabs({ active, counts }: Readonly<EventTabsProps>) {
  const t = useTranslations("Events.periods");

  return (
    <nav aria-label={t("label")} className="mb-8">
      <ul className="flex gap-6 border-b">
        {PERIODS.map((period) => (
          <li key={period}>
            <Link
              href={eventsHref(period)}
              aria-current={period === active ? "page" : undefined}
              scroll={false}
              // Précharge la liste de l'autre onglet, et pas seulement le shell de la page.
              prefetch
              className="text-muted-foreground hover:text-foreground aria-[current=page]:text-primary after:bg-primary relative inline-flex min-h-11 items-center text-[15px] font-semibold tabular-nums after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:opacity-0 aria-[current=page]:after:opacity-100"
            >
              {t(period, { count: counts[period] })}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

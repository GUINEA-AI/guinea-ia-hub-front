import { SearchIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/ui/input";
import type { Status } from "@/core/api/types";
import { Link } from "@/i18n/navigation";
import type { EventPeriod } from "../../period";
import {
  adminEventsHref,
  periodParam,
  STATUS_PARAMS,
  statusParam,
  type AdminEventsQuery,
} from "../query";

const STATUSES: readonly Status[] = Object.values(STATUS_PARAMS);
const PERIODS: readonly EventPeriod[] = ["upcoming", "past"];

// Filtres rapides. Statut : onglets soulignés, comme ceux de l'agenda. Période : liens plus
// discrets, à côté de la recherche. Tous sont des liens : un filtre a son URL, se partage et suit le bouton Retour.
const STATUS_LINK =
  "text-muted-foreground hover:text-foreground aria-[current=page]:text-primary after:bg-primary relative inline-flex min-h-11 items-center whitespace-nowrap text-sm font-semibold after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:opacity-0 aria-[current=page]:after:opacity-100";
const PERIOD_LINK =
  "text-muted-foreground hover:text-foreground aria-[current=page]:bg-secondary aria-[current=page]:text-foreground inline-flex h-9 items-center rounded-md px-3 text-sm font-medium whitespace-nowrap";

const current = (active: boolean) => (active ? "page" : undefined);

export function EventFilters({ query }: Readonly<{ query: AdminEventsQuery }>) {
  const t = useTranslations("Admin.events.filters");
  const { status, when, q } = query;

  return (
    <div className="mb-6 flex flex-col gap-4">
      {/* Sur mobile, les cinq onglets se répartissent la largeur : ils tiennent à 360 px. Plus
          étroit, la bande défile. */}
      <nav aria-label={t("status")} className="-mx-1 overflow-x-auto px-1">
        <ul className="flex justify-between gap-3 border-b sm:justify-start sm:gap-6">
          {[undefined, ...STATUSES].map((value) => (
            <li key={value ?? "all"}>
              <Link
                href={adminEventsHref({ status: value, when, q })}
                aria-current={current(value === status)}
                className={STATUS_LINK}
              >
                {value ? t(`statuses.${value}`) : t("allStatuses")}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Sans `action`, le formulaire revient sur la page courante ; la recherche repart de la page 1.
            Un seul champ : la touche Entrée l'envoie, sans bouton. */}
        <form role="search" className="relative w-full sm:max-w-[360px]">
          <label htmlFor="event-search" className="sr-only">
            {t("search")}
          </label>
          <SearchIcon
            aria-hidden
            className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
          />
          <Input
            id="event-search"
            name="q"
            type="search"
            defaultValue={q}
            maxLength={100}
            placeholder={t("searchPlaceholder")}
            className="bg-card h-10 pl-9"
          />
          {status && <input type="hidden" name="statut" value={statusParam(status)} />}
          {when && <input type="hidden" name="periode" value={periodParam(when)} />}
        </form>
        <nav aria-label={t("period")}>
          <ul className="flex flex-wrap gap-1">
            {[undefined, ...PERIODS].map((value) => (
              <li key={value ?? "all"}>
                <Link
                  href={adminEventsHref({ status, when: value, q })}
                  aria-current={current(value === when)}
                  className={PERIOD_LINK}
                >
                  {value ? t(value) : t("allPeriods")}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}

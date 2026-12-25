import { useTranslations } from "next-intl";
import { FilterLinks, SearchForm, StatusTabs } from "@/core/admin/content/list-filters";
import { statusParam } from "@/core/admin/content/status";
import type { EventPeriod } from "../../period";
import { adminEventsHref, periodParam, type AdminEventsQuery } from "../query";

const PERIODS: readonly (EventPeriod | undefined)[] = [undefined, "upcoming", "past"];

/** Filtres de la liste : statut, recherche, période. */
export function EventFilters({ query }: Readonly<{ query: AdminEventsQuery }>) {
  const t = useTranslations("Admin.events.filters");
  const { status, when, q } = query;

  return (
    <div className="mb-6 flex flex-col gap-4">
      <StatusTabs
        status={status}
        hrefFor={(value) => adminEventsHref({ status: value, when, q })}
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchForm
          id="event-search"
          q={q}
          placeholder={t("searchPlaceholder")}
          keep={{ statut: status && statusParam(status), periode: when && periodParam(when) }}
        />
        <FilterLinks
          label={t("period")}
          values={PERIODS}
          current={when}
          hrefFor={(value) => adminEventsHref({ status, when: value, q })}
          labelFor={(value) => (value ? t(value) : t("allPeriods"))}
        />
      </div>
    </div>
  );
}

import { notFound } from "next/navigation";
import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";
import { getEventCounts, getEvents } from "../api";
import { eventsHref, parseEventsQuery } from "../period";
import { EventAgenda } from "./event-agenda";
import { EventTabs } from "./event-tabs";
import { Pagination } from "@/components/common/pagination";
import { EventListSkeleton } from "./upcoming-events";

export const EVENTS_PAGE_SIZE = 10;

type EventsBrowserProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * Onglets, liste et pagination de l'agenda. `searchParams` est une donnée d'exécution : la page
 * passe sa promesse, à attendre dans un Suspense. Les valeurs extraites sont ensuite passées aux
 * fonctions mises en cache.
 */
export async function EventsBrowser({ searchParams }: Readonly<EventsBrowserProps>) {
  const { period, page } = parseEventsQuery(await searchParams);
  const [events, counts] = await Promise.all([
    getEvents(period, { page, pageSize: EVENTS_PAGE_SIZE }),
    getEventCounts(),
  ]);
  const totalPages = Math.ceil(events.total / EVENTS_PAGE_SIZE);
  if (page > Math.max(totalPages, 1)) notFound();

  return (
    <>
      <EventTabs active={period} counts={counts} />
      <EventAgenda events={events.items} period={period} />
      <Pagination
        page={page}
        totalPages={totalPages}
        hrefFor={(target) => eventsHref(period, target)}
      />
    </>
  );
}

const SKELETON_CARDS = 3;

export function EventsBrowserSkeleton() {
  const t = useTranslations("Common");

  return (
    <div role="status">
      <span className="sr-only">{t("loading")}</span>
      <Skeleton aria-hidden className="mb-8 h-11 w-56" />
      <EventListSkeleton count={SKELETON_CARDS} />
    </div>
  );
}

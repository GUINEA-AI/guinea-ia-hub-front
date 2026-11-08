import { CalendarXIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/common/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { getUpcomingEvents } from "../api";
import type { EventSummary } from "../schema";
import { EventRow } from "./event-row";

export function EventList({ events }: Readonly<{ events: readonly EventSummary[] }>) {
  const t = useTranslations("Events");

  if (events.length === 0) return <EmptyState icon={CalendarXIcon} title={t("empty")} />;
  return (
    <ul className="flex flex-col gap-3">
      {events.map((event) => (
        <li key={event.id}>
          <EventRow event={event} />
        </li>
      ))}
    </ul>
  );
}

/** Les prochains événements, chargés côté serveur. À envelopper dans un Suspense. */
export async function UpcomingEvents({ limit }: Readonly<{ limit: number }>) {
  const events = await getUpcomingEvents({ limit });
  return <EventList events={events} />;
}

export function EventListSkeleton({ count }: Readonly<{ count: number }>) {
  return (
    <div className="flex flex-col gap-3" aria-hidden>
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={`event-${index}`} className="h-[116px] rounded-lg sm:h-[104px]" />
      ))}
    </div>
  );
}

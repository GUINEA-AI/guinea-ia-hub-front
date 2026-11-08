import { CalendarXIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/common/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { getUpcomingEvents } from "../api";
import type { EventSummary } from "../schema";
import { EventCard } from "./event-card";

export function EventList({ events }: Readonly<{ events: readonly EventSummary[] }>) {
  const t = useTranslations("Events");

  if (events.length === 0) return <EmptyState icon={CalendarXIcon} title={t("empty")} />;
  return (
    <ul className="flex flex-col gap-4">
      {events.map((event, index) => (
        <li key={event.id}>
          <EventCard event={event} reversed={index % 2 === 1} />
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
    <div className="flex flex-col gap-4" aria-hidden>
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={`event-${index}`} className="h-[380px] rounded-[14px] sm:h-[176px]" />
      ))}
    </div>
  );
}

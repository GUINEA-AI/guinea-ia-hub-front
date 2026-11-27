import { CalendarXIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/common/empty-state";
import { eventsHref, type EventPeriod } from "../period";
import type { EventSummary } from "../schema";
import { EventList } from "./upcoming-events";

type EventAgendaProps = { events: readonly EventSummary[]; period: EventPeriod };

/**
 * Liste d'une période de l'agenda, avec les cartes de l'accueil. Vide, elle renvoie des
 * événements à venir vers les passés.
 */
export function EventAgenda({ events, period }: Readonly<EventAgendaProps>) {
  const t = useTranslations("Events");
  const isPast = period === "past";

  if (events.length === 0) {
    return (
      <EmptyState
        icon={CalendarXIcon}
        title={t(isPast ? "emptyPast" : "empty")}
        action={isPast ? undefined : { href: eventsHref("past"), label: t("seePast") }}
      />
    );
  }
  return <EventList events={events} />;
}

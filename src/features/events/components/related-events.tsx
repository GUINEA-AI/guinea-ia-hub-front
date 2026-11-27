import { useTranslations } from "next-intl";
import { Section } from "@/components/common/section";
import { getRelatedEvents } from "../api";
import type { EventSummary } from "../schema";
import { EventList } from "./upcoming-events";

const RELATED_COUNT = 3;

/**
 * « Quelle est la prochaine étape ? » : d'autres événements, y compris après un événement passé.
 * Même section que « Événements à venir » sur l'accueil.
 */
export function RelatedEventsSection({ events }: Readonly<{ events: readonly EventSummary[] }>) {
  const t = useTranslations("Events");

  if (events.length === 0) return null;
  return (
    <Section alt title={t("related")} action={{ href: "/evenements", label: t("all") }}>
      <EventList events={events} />
    </Section>
  );
}

/** Les prochains événements, sans celui de la fiche. À envelopper dans un Suspense. */
export async function RelatedEvents({ slug }: Readonly<{ slug: string }>) {
  return <RelatedEventsSection events={await getRelatedEvents(slug, RELATED_COUNT)} />;
}

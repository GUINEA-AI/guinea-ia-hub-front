import { siteConfig } from "@/config/site";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import type { Event } from "../schema";

const ATTENDANCE_MODES = {
  onsite: "OfflineEventAttendanceMode",
  online: "OnlineEventAttendanceMode",
  hybrid: "MixedEventAttendanceMode",
} as const;

/**
 * Données structurées schema.org/Event, lues par les moteurs de recherche. Un champ absent de l'API
 * vaut `undefined`, que JSON.stringify omet, plutôt que `null`.
 */
export function eventJsonLd(event: Event, url: string) {
  const place = event.location
    ? { "@type": "Place", name: event.location, address: event.location }
    : undefined;
  const virtual = { "@type": "VirtualLocation", url };
  const locations = { onsite: place, online: virtual, hybrid: place ? [place, virtual] : virtual };

  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title,
    description: event.summary ?? undefined,
    image: event.coverImageUrl ?? undefined,
    startDate: event.startsAt,
    endDate: event.endsAt ?? undefined,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: `https://schema.org/${ATTENDANCE_MODES[event.format]}`,
    location: locations[event.format],
    organizer: { "@type": "Organization", name: event.organizer },
    url,
  };
}

export function EventJsonLd({ event }: Readonly<{ event: Event }>) {
  const path = getPathname({ href: `/evenements/${event.slug}`, locale: routing.defaultLocale });
  const json = JSON.stringify(eventJsonLd(event, new URL(path, siteConfig.url).href));

  return (
    <script
      type="application/ld+json"
      // `<` échappé : un texte venu de l'API ne peut pas fermer la balise script.
      dangerouslySetInnerHTML={{ __html: json.replaceAll("<", "\\u003c") }}
    />
  );
}

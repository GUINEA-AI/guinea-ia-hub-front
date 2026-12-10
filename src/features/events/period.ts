import { z } from "zod";

// Agenda : événements à venir ou passés, et leurs paramètres d'URL (/fr/evenements?periode=passes&page=2).

export type EventPeriod = "upcoming" | "past";

/**
 * Un événement reste « à venir » tant qu'il n'est pas terminé ; sans date de fin, il se termine à son
 * début. Même règle que le backend (Event.is_past), qui fait foi : seules les données simulées s'en servent.
 */
export function isEventPast(
  event: Readonly<{ startsAt: string; endsAt: string | null }>,
  now = Date.now(),
): boolean {
  return Date.parse(event.endsAt ?? event.startsAt) < now;
}

const PAST_PARAM = "passes";

// Un paramètre inconnu ou mal formé retombe sur la valeur par défaut, sans erreur.
const querySchema = z.object({
  periode: z.enum(["a-venir", PAST_PARAM]).catch("a-venir"),
  page: z.coerce.number().int().min(1).catch(1),
});

export type EventsQuery = { period: EventPeriod; page: number };

export function parseEventsQuery(
  searchParams: Readonly<Record<string, string | string[] | undefined>>,
): EventsQuery {
  const { periode, page } = querySchema.parse(searchParams);
  return { period: periode === PAST_PARAM ? "past" : "upcoming", page };
}

/** Lien vers une page de l'agenda, sans paramètre superflu : « /evenements » pour la première page à venir. */
export function eventsHref(period: EventPeriod, page = 1): string {
  const params = new URLSearchParams();
  if (period === "past") params.set("periode", PAST_PARAM);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/evenements?${query}` : "/evenements";
}

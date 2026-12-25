import { cacheLife, cacheTag } from "next/cache";
import { apiGet, apiGetOrNull } from "@/core/api/client";
import { paginate } from "@/core/api/paginate";
import { isMockMode } from "@/core/api/source";
import { pageQuery, paginatedSchema, type Paginated } from "@/core/api/types";
import { mockEvents, type MockEvent } from "./mock";
import { isEventPast, type EventPeriod } from "./period";
import { eventSchema, eventSummarySchema, type Event, type EventSummary } from "./schema";

/** Étiquette du cache des pages publiques, invalidée par chaque action du back-office (`updateTag`). */
export const EVENTS_CACHE_TAG = "events";
const DEFAULT_LIMIT = 10;

type ListOptions = { limit?: number };
type PageOptions = { page?: number; pageSize?: number };

// Données simulées : ce que l'API enverrait, avec les champs qu'elle calcule.
function toPayload(event: MockEvent, now: number) {
  const isPast = isEventPast(event, now);
  // Aucun inscrit dans les données simulées : toutes les places restent libres.
  const remainingPlaces = event.registrationMode === "Formulaire interne" ? event.capacity : null;
  return {
    ...event,
    isPast,
    remainingPlaces,
    canRegister: !isPast && event.registrationMode !== "Aucune" && remainingPlaces !== 0,
  };
}

const publishedMocks = (now: number) =>
  mockEvents.filter((event) => event.status === "published").map((event) => toPayload(event, now));

const byStartDate = (a: EventSummary, b: EventSummary) =>
  Date.parse(a.startsAt) - Date.parse(b.startsAt);

function mockEventPage(when: EventPeriod, page: number, pageSize: number) {
  const events = publishedMocks(Date.now())
    .filter((event) => event.isPast === (when === "past"))
    .map((event) => eventSummarySchema.parse(event))
    .sort(byStartDate);
  if (when === "past") events.reverse();
  return paginate(events, page, pageSize);
}

/**
 * Une page d'événements à venir (du plus proche au plus lointain) ou passés (du plus récent au plus
 * ancien). `Date.now()` n'est lu que dans cette fonction mise en cache, comme l'exige Cache Components.
 */
export async function getEvents(
  when: EventPeriod,
  { page = 1, pageSize = DEFAULT_LIMIT }: PageOptions = {},
): Promise<Paginated<EventSummary>> {
  "use cache";
  cacheLife("hours");
  cacheTag(EVENTS_CACHE_TAG);
  if (isMockMode("events")) return mockEventPage(when, page, pageSize);
  return apiGet(
    `/v1/events?when=${when}&${pageQuery(page, pageSize)}`,
    paginatedSchema(eventSummarySchema),
  );
}

/** Événements à venir, du plus proche au plus lointain. */
export async function getUpcomingEvents({ limit = DEFAULT_LIMIT }: ListOptions = {}) {
  return (await getEvents("upcoming", { pageSize: limit })).items;
}

/** Événements passés, du plus récent au plus ancien. */
export async function getPastEvents({ limit = DEFAULT_LIMIT }: ListOptions = {}) {
  return (await getEvents("past", { pageSize: limit })).items;
}

/** Nombre d'événements de chaque période, pour les onglets de l'agenda. */
export async function getEventCounts(): Promise<Record<EventPeriod, number>> {
  const [upcoming, past] = await Promise.all([
    getEvents("upcoming", { pageSize: 1 }),
    getEvents("past", { pageSize: 1 }),
  ]);
  return { upcoming: upcoming.total, past: past.total };
}

/** Les prochains événements, sans celui de la fiche affichée. */
export async function getRelatedEvents(slug: string, limit: number) {
  const events = await getUpcomingEvents({ limit: limit + 1 });
  return events.filter((event) => event.slug !== slug).slice(0, limit);
}

/** Fiche d'un événement publié, ou `null` si le slug est inconnu. */
export async function getEventBySlug(slug: string): Promise<Event | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(EVENTS_CACHE_TAG);
  if (isMockMode("events")) {
    const event = publishedMocks(Date.now()).find((item) => item.slug === slug);
    return event ? eventSchema.parse(event) : null;
  }
  return apiGetOrNull(`/v1/events/${encodeURIComponent(slug)}`, eventSchema);
}

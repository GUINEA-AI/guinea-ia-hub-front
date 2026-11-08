import { cacheLife, cacheTag } from "next/cache";
import { apiGet, apiGetOrNull } from "@/core/api/client";
import { paginate } from "@/core/api/paginate";
import { isMockMode } from "@/core/api/source";
import { paginatedSchema } from "@/core/api/types";
import { mockEvents } from "./mock";
import { eventSchema, eventSummarySchema, type Event, type EventSummary } from "./schema";

const CACHE_TAG = "events";
const DEFAULT_LIMIT = 10;

type When = "upcoming" | "past";
type ListOptions = { limit?: number };

const byStartDate = (a: EventSummary, b: EventSummary) =>
  Date.parse(a.startsAt) - Date.parse(b.startsAt);

// Un événement reste « à venir » tant qu'il n'est pas terminé.
function listMockEvents(when: When, limit: number): EventSummary[] {
  const now = Date.now();
  const events = mockEvents
    .filter((event) => event.status === "published")
    .filter((event) => Date.parse(event.endsAt) >= now === (when === "upcoming"))
    .map((event) => eventSummarySchema.parse(event))
    .sort(byStartDate);
  if (when === "past") events.reverse();
  return paginate(events, 1, limit).items;
}

async function listEvents(when: When, limit: number): Promise<EventSummary[]> {
  if (isMockMode()) return listMockEvents(when, limit);
  const page = await apiGet(
    `/v1/events?when=${when}&page=1&pageSize=${limit}`,
    paginatedSchema(eventSummarySchema),
  );
  return page.items;
}

/** Événements à venir, du plus proche au plus lointain. */
export async function getUpcomingEvents({ limit = DEFAULT_LIMIT }: ListOptions = {}) {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAG);
  return listEvents("upcoming", limit);
}

/** Événements passés, du plus récent au plus ancien. */
export async function getPastEvents({ limit = DEFAULT_LIMIT }: ListOptions = {}) {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAG);
  return listEvents("past", limit);
}

/** Fiche d'un événement publié, ou `null` si le slug est inconnu. */
export async function getEventBySlug(slug: string): Promise<Event | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAG);
  if (isMockMode()) {
    return mockEvents.find((event) => event.slug === slug && event.status === "published") ?? null;
  }
  return apiGetOrNull(`/v1/events/${encodeURIComponent(slug)}`, eventSchema);
}

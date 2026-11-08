import type { Event } from "@/features/events/schema";
import type { News } from "@/features/news/schema";

let sequence = 0;
const nextId = () => ++sequence;

export function makeEvent(overrides: Partial<Event> = {}): Event {
  const id = nextId();
  return {
    id: `evt-${id}`,
    slug: `evenement-${id}`,
    title: `Événement ${id}`,
    summary: "Résumé",
    description: "Description",
    startsAt: "2026-12-05T09:30:00Z",
    endsAt: "2026-12-05T13:00:00Z",
    location: "Conakry, Kaloum",
    format: "onsite",
    category: "Atelier",
    speakers: [],
    organizer: "Guinea IA",
    registrationUrl: null,
    cover: null,
    status: "published",
    ...overrides,
  };
}

export function makeNews(overrides: Partial<News> = {}): News {
  const id = nextId();
  return {
    id: `news-${id}`,
    slug: `actualite-${id}`,
    title: `Actualité ${id}`,
    excerpt: "Extrait",
    body: "Corps",
    publishedAt: "2026-10-28T09:00:00Z",
    category: "Activités",
    author: "Équipe Guinea IA",
    cover: null,
    status: "published",
    ...overrides,
  };
}

/** Réponse HTTP JSON pour simuler fetch. */
export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

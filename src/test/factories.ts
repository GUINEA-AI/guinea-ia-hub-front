import type { EventAdminPayload } from "@/features/events/admin/schema";
import type { MockEvent } from "@/features/events/mock";
import { eventSchema, type Event, type EventPayload } from "@/features/events/schema";
import type { ContactMessagePayload } from "@/features/contact/schema";
import type { MembershipRequestPayload } from "@/features/membership/schema";
import type { ArticleAdminPayload, News, NewsCategory } from "@/features/news/schema";

let sequence = 0;
const nextId = () => ++sequence;

/** Événement tel que l'API l'envoie (libellés du backend), pour les tests de l'API et du schéma. */
export function makeEventPayload(overrides: Partial<EventPayload> = {}): EventPayload {
  const id = nextId();
  return {
    id: `evt-${id}`,
    slug: `evenement-${id}`,
    title: `Événement ${id}`,
    summary: "Résumé",
    coverImageUrl: null,
    startsAt: "2026-12-05T09:30:00Z",
    endsAt: "2026-12-05T13:00:00Z",
    location: "Conakry, Kaloum",
    format: "Présentiel",
    category: "Atelier",
    registrationMode: "Aucune",
    isFeatured: false,
    isPast: false,
    canRegister: false,
    description: "<p>Description</p>",
    speakers: [],
    organizer: "Guinea AI",
    registrationUrl: null,
    capacity: null,
    publishedAt: "2026-11-02T09:00:00Z",
    metaTitle: null,
    metaDescription: null,
    ...overrides,
  };
}

/** Événement du back-office tel que l'API l'envoie : brouillon jamais publié par défaut. */
export function makeEventAdminPayload(
  overrides: Partial<EventAdminPayload> = {},
): EventAdminPayload {
  return {
    ...makeEventPayload({ publishedAt: null }),
    status: "Brouillon",
    createdAt: "2026-11-01T10:00:00Z",
    updatedAt: "2026-11-02T10:00:00Z",
    ...overrides,
  };
}

/** Événement des données simulées : sans les champs calculés, avec un statut de publication. */
export function makeMockEvent(overrides: Partial<MockEvent> = {}): MockEvent {
  // Champs calculés retirés : les données simulées les calculent à la lecture.
  const payload: Partial<EventPayload> = makeEventPayload();
  delete payload.isPast;
  delete payload.canRegister;
  return { ...(payload as MockEvent), status: "published", ...overrides };
}

/** Événement tel que les composants le reçoivent (codes du front). */
export function makeEvent(overrides: Partial<Event> = {}): Event {
  return { ...eventSchema.parse(makeEventPayload()), ...overrides };
}

export function makeNewsCategory(overrides: Partial<NewsCategory> = {}): NewsCategory {
  return { id: 1, name: "Activités", slug: "activites", ...overrides };
}

/** Article au format de l'API publique (`ArticleDetail`), sans adresse de média relative. */
export function makeNews(overrides: Partial<News> = {}): News {
  const id = nextId();
  return {
    id: `news-${id}`,
    slug: `actualite-${id}`,
    title: `Actualité ${id}`,
    excerpt: "Extrait",
    coverImageUrl: null,
    category: makeNewsCategory(),
    authorName: "Équipe Guinea IA",
    publishedAt: "2026-10-28T09:00:00Z",
    isFeatured: false,
    content: "<p>Corps</p>",
    metaTitle: null,
    metaDescription: null,
    related: [],
    ...overrides,
  };
}

/** Article du back-office, au format exact de l'API (`ArticleAdminOut`, statut en libellé). */
export function makeArticlePayload(
  overrides: Partial<ArticleAdminPayload> = {},
): ArticleAdminPayload {
  const news: Partial<News> = makeNews();
  delete news.related;
  return {
    ...(news as Omit<News, "related">),
    status: "Publié",
    createdAt: "2026-10-20T09:00:00Z",
    updatedAt: "2026-10-28T09:00:00Z",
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

/** Demande d'adhésion au format exact de l'API (statut en libellé). */
export function makeMembershipPayload(
  overrides: Partial<MembershipRequestPayload> = {},
): MembershipRequestPayload {
  const id = nextId();
  return {
    id: `adh-${id}`,
    lastName: "Camara",
    firstName: "Awa",
    email: "awa.camara@example.org",
    phone: "+224 620 12 34 56",
    city: "Conakry",
    profession: "Étudiante",
    interestDomain: "Data",
    aiLevel: "Débutant",
    skills: null,
    motivation: "Je veux apprendre l'IA avec la communauté.",
    status: "Nouvelle",
    internalNote: null,
    createdAt: "2026-12-24T12:41:00Z",
    processedAt: null,
    ...overrides,
  };
}

/** Message de contact au format exact de l'API (type et statut en libellés). */
export function makeContactMessagePayload(
  overrides: Partial<ContactMessagePayload> = {},
): ContactMessagePayload {
  const id = nextId();
  return {
    id: `msg-${id}`,
    kind: "Contact",
    fullName: "Mamadou Bah",
    email: "mamadou@example.org",
    phone: null,
    organization: null,
    jobTitle: null,
    subject: "Formation",
    partnershipType: null,
    message: "Bonjour, proposez-vous des formations en entreprise ?",
    status: "Nouveau",
    internalNote: null,
    createdAt: "2026-12-24T13:05:00Z",
    ...overrides,
  };
}

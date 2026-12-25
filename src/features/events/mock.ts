import type { Status } from "@/core/api/types";
import type { EventPayload } from "./schema";

/**
 * Événement simulé, au format exact de l'API. `status` remplace le filtre du backend (seuls les
 * événements publiés sortent) ; `isPast` et `canRegister` sont calculés à la lecture, comme côté API.
 */
export type MockEvent = Omit<EventPayload, "isPast" | "canRegister" | "remainingPlaces"> & {
  status: Status;
};

// Événements de la maquette (lignes 424 à 443), textes réécrits. Les dates sont relatives au
// chargement du module : la démo garde toujours des événements à venir et d'autres passés, quelle
// que soit la date du build (des dates fixes finissaient par vieillir et cassaient l'agenda).
// Conakry est à UTC+0, comme `toISOString` : `inDays(0, "09:30:00")` est 09h30 aujourd'hui.
function inDays(days: number, time: string): string {
  const today = new Date();
  const date = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + days),
  );
  return `${date.toISOString().slice(0, 10)}T${time}Z`;
}

// Les liens d'inscription sont fictifs (example.com) : ils montrent l'état « inscriptions ouvertes »
// de la fiche.
export const mockEvents: MockEvent[] = [
  {
    id: "evt-atelier-prompting",
    slug: "atelier-prompting",
    title: "Bien formuler ses demandes à un assistant IA",
    summary: "Un atelier pratique pour obtenir des réponses utiles d'un assistant IA au travail.",
    description:
      "<p>Venez avec vos propres cas, un courrier à rédiger ou un rapport à résumer. Nous verrons ensemble comment formuler la demande pour obtenir un résultat exploitable.</p><p>La seconde partie de l'atelier porte sur la vérification : relire une réponse, repérer une erreur et savoir quand ne pas utiliser l'outil.</p>",
    startsAt: inDays(6, "09:30:00"),
    endsAt: inDays(6, "13:00:00"),
    location: "Conakry, Kaloum",
    format: "Présentiel",
    category: "Atelier",
    speakers: [
      { name: "Responsable Formation, Guinea AI", role: null },
      { name: "Consultante en transformation numérique", role: null },
    ],
    organizer: "Guinea AI, Pôle Formation",
    registrationUrl: "https://example.com/inscriptions/atelier-prompting",
    registrationMode: "Lien externe",
    isFeatured: true,
    capacity: 40,
    publishedAt: "2026-11-02T09:00:00Z",
    metaTitle: null,
    metaDescription: null,
    coverImageUrl: null,
    status: "published",
  },
  {
    id: "evt-webinaire-ia-generative",
    slug: "webinaire-ia-generative",
    title: "L'IA générative expliquée simplement",
    summary: "Ce que l'IA générative sait faire, et là où elle se trompe. Ouvert à tous.",
    description:
      "<p>Aucune connaissance technique n'est demandée. Nous expliquerons comment fonctionnent ChatGPT et les outils du même genre, quand on peut s'y fier et quand il faut vérifier.</p>",
    startsAt: inDays(18, "18:00:00"),
    endsAt: inDays(18, "19:30:00"),
    location: null,
    format: "En ligne",
    category: "Webinaire",
    speakers: [{ name: "Équipe pédagogique Guinea AI", role: null }],
    organizer: "Guinea AI",
    registrationUrl: null,
    registrationMode: "Formulaire interne",
    isFeatured: false,
    capacity: null,
    publishedAt: "2026-11-02T09:00:00Z",
    metaTitle: null,
    metaDescription: null,
    coverImageUrl: null,
    status: "published",
  },
  {
    id: "evt-hackathon-agri",
    slug: "hackathon-agri",
    title: "Hackathon IA et agriculture",
    summary: "Deux jours pour construire des prototypes avec des producteurs guinéens.",
    description:
      "<p>Des équipes de développeurs, d'agronomes et d'étudiants travaillent sur des problèmes soumis par des coopératives. Des mentors les suivent pendant les deux jours, puis un jury départage les prototypes.</p>",
    startsAt: inDays(48, "08:00:00"),
    endsAt: inDays(49, "18:00:00"),
    location: "Conakry, Dixinn",
    format: "Présentiel",
    category: "Hackathon",
    speakers: [
      { name: "Mentors data et développement", role: null },
      { name: "Experts du secteur agricole", role: null },
    ],
    organizer: "Guinea AI et partenaires",
    registrationUrl: "https://example.com/inscriptions/hackathon-agri",
    registrationMode: "Lien externe",
    isFeatured: false,
    capacity: 80,
    publishedAt: "2026-11-02T09:00:00Z",
    metaTitle: null,
    metaDescription: null,
    coverImageUrl: null,
    status: "published",
  },
  {
    id: "evt-meetup-kindia",
    slug: "meetup-kindia",
    title: "Meetup développeurs IA à Kindia",
    summary: "Chacun montre ce sur quoi il travaille, puis on forme des équipes pour la suite.",
    description:
      "<p>Une soirée entre développeurs, étudiants et curieux de la région. Apportez un projet à montrer, même inachevé.</p>",
    startsAt: inDays(69, "15:00:00"),
    endsAt: inDays(69, "18:00:00"),
    location: "Kindia",
    format: "Hybride",
    category: "Meetup",
    speakers: [{ name: "Membres de la communauté Guinea AI", role: null }],
    organizer: "Guinea AI, antenne de Kindia",
    registrationUrl: null,
    registrationMode: "Aucune",
    isFeatured: false,
    capacity: null,
    publishedAt: "2026-11-02T09:00:00Z",
    metaTitle: null,
    metaDescription: null,
    coverImageUrl: null,
    status: "published",
  },
  {
    id: "evt-journee-ia-sante",
    slug: "journee-ia-sante",
    title: "Journée IA et santé",
    summary: "Des soignants et des chercheurs ont discuté de l'IA dans les hôpitaux guinéens.",
    description:
      "<p>Des soignants et des chercheurs ont parlé de ce que l'IA peut déjà apporter aux hôpitaux guinéens, par exemple pour suivre les stocks de médicaments.</p>",
    startsAt: inDays(-31, "10:00:00"),
    endsAt: inDays(-31, "16:00:00"),
    location: null,
    format: "En ligne",
    category: "Conférence",
    speakers: [
      { name: "Professionnels de santé", role: null },
      { name: "Chercheurs en data science", role: null },
    ],
    organizer: "Guinea AI",
    registrationUrl: null,
    registrationMode: "Aucune",
    isFeatured: false,
    capacity: null,
    publishedAt: "2026-11-02T09:00:00Z",
    metaTitle: null,
    metaDescription: null,
    coverImageUrl: null,
    status: "published",
  },
  {
    id: "evt-lancement",
    slug: "lancement",
    title: "Lancement officiel de Guinea AI",
    summary: "La première présentation publique de la communauté et de ses priorités.",
    description:
      "<p>Le bureau a présenté la communauté et ses premières priorités devant des membres et des partenaires.</p>",
    startsAt: inDays(-120, "10:00:00"),
    endsAt: inDays(-120, "13:00:00"),
    location: "Conakry, Kaloum",
    format: "Présentiel",
    category: "Conférence",
    speakers: [{ name: "Bureau de Guinea AI", role: null }],
    organizer: "Guinea AI",
    registrationUrl: null,
    registrationMode: "Aucune",
    isFeatured: false,
    capacity: null,
    publishedAt: "2026-11-02T09:00:00Z",
    metaTitle: null,
    metaDescription: null,
    coverImageUrl: null,
    status: "published",
  },
];

import type { ArticleAdminPayload, NewsCategory } from "./schema";

// Catégories du backend (DEFAULT_NEWS_CATEGORIES), dans l'ordre de `GET /news/categories`.
export const mockNewsCategories: NewsCategory[] = [
  { id: 1, name: "Activités", slug: "activites" },
  { id: 6, name: "Annonces", slug: "annonces" },
  { id: 2, name: "Événements", slug: "evenements" },
  { id: 5, name: "Formations", slug: "formations" },
  { id: 7, name: "Opportunités", slug: "opportunites" },
  { id: 3, name: "Partenariats", slug: "partenariats" },
  { id: 4, name: "Projets", slug: "projets" },
];

const category = (name: string) =>
  mockNewsCategories.find((item) => item.name === name) ?? mockNewsCategories[0]!;

// Actualités de la maquette (lignes 495 à 508), textes réécrits sans chiffres non vérifiés, au
// format du back-office (`ArticleAdminOut`) : les listes publiques n'en gardent que les publiées.
export const mockNews: ArticleAdminPayload[] = [
  {
    id: "news-hackathon-annonce",
    slug: "hackathon-annonce",
    title: "Notre premier hackathon portera sur l'agriculture",
    excerpt:
      "Les inscriptions sont ouvertes. Les équipes travailleront sur des problèmes soumis par des coopératives agricoles.",
    content:
      "<p>Le hackathon aura lieu les 23 et 24 janvier 2027 à Conakry.</p><p>Les équipes mêleront développeurs, agronomes et étudiants. Les sujets viennent de coopératives agricoles, par exemple prévoir une récolte ou trouver des acheteurs.</p><p>Les équipes primées seront accompagnées par la communauté pour tester leur prototype sur le terrain.</p>",
    coverImageUrl: null,
    category: category("Événements"),
    authorName: "Équipe Guinea AI",
    publishedAt: "2026-10-28T09:00:00Z",
    isFeatured: true,
    status: "Publié",
    metaTitle: null,
    metaDescription: null,
    createdAt: "2026-10-28T09:00:00Z",
    updatedAt: "2026-10-28T09:00:00Z",
  },
  {
    id: "news-partenariat-universites",
    slug: "partenariat-universites",
    title: "Des ateliers bientôt sur les campus",
    excerpt:
      "Guinea AI a signé des conventions avec des établissements d'enseignement supérieur. Les étudiants pourront y suivre des ateliers et être accompagnés sur leurs projets.",
    content:
      "<p>Guinea AI a signé des conventions de partenariat avec des établissements d'enseignement supérieur.</p><p>Des ateliers auront lieu directement sur les campus. Les étudiants qui utilisent l'IA dans leur projet de fin d'études pourront aussi être suivis par un membre de la communauté.</p>",
    coverImageUrl: null,
    category: category("Partenariats"),
    authorName: "Bureau de Guinea AI",
    publishedAt: "2026-09-03T09:00:00Z",
    isFeatured: false,
    status: "Publié",
    metaTitle: null,
    metaDescription: null,
    createdAt: "2026-09-03T09:00:00Z",
    updatedAt: "2026-09-03T09:00:00Z",
  },
  {
    id: "news-appel-projets",
    slug: "appel-projets",
    title: "Les premiers projets accompagnés sont connus",
    excerpt:
      "Ils touchent à la santé, à l'éducation et à l'environnement. Chaque équipe travaille maintenant avec un mentor.",
    content:
      "<p>Le premier appel à projets de Guinea AI, lancé en juin, est clos.</p><p>Les équipes retenues commencent à cadrer leur projet avec un mentor de la communauté.</p>",
    coverImageUrl: null,
    category: category("Projets"),
    authorName: "Département Produits et Projets IA",
    publishedAt: "2026-07-18T09:00:00Z",
    isFeatured: false,
    status: "Publié",
    metaTitle: null,
    metaDescription: null,
    createdAt: "2026-07-18T09:00:00Z",
    updatedAt: "2026-07-18T09:00:00Z",
  },
  {
    id: "news-bilan-lancement",
    slug: "bilan-lancement",
    title: "Retour sur le lancement de Guinea AI",
    excerpt: "Le 14 juin, la communauté s'est présentée publiquement à Conakry.",
    content:
      "<p>Le 14 juin 2026, Guinea AI s'est présentée publiquement à Conakry.</p><p>La feuille de route tient en deux priorités : former aux outils d'IA et aider des projets locaux à aboutir.</p>",
    coverImageUrl: null,
    category: category("Activités"),
    authorName: "Équipe Guinea AI",
    publishedAt: "2026-06-16T09:00:00Z",
    isFeatured: false,
    status: "Publié",
    metaTitle: null,
    metaDescription: null,
    createdAt: "2026-06-16T09:00:00Z",
    updatedAt: "2026-06-16T09:00:00Z",
  },
];

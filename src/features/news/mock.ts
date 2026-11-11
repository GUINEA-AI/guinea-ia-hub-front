import type { News } from "./schema";

// Actualités de la maquette (lignes 495 à 508), textes réécrits sans chiffres non vérifiés.
// Dates et hackathon alignés sur les événements simulés.
export const mockNews: News[] = [
  {
    id: "news-hackathon-annonce",
    slug: "hackathon-annonce",
    title: "Notre premier hackathon portera sur l'agriculture",
    excerpt:
      "Les inscriptions sont ouvertes. Les équipes travailleront sur des problèmes soumis par des coopératives agricoles.",
    body: "Le hackathon aura lieu les 23 et 24 janvier 2027 à Conakry.\n\nLes équipes mêleront développeurs, agronomes et étudiants. Les sujets viennent de coopératives agricoles, par exemple prévoir une récolte ou trouver des acheteurs.\n\nLes équipes primées seront accompagnées par la communauté pour tester leur prototype sur le terrain.",
    publishedAt: "2026-10-28T09:00:00Z",
    category: "Événements",
    author: "Équipe Guinea AI",
    cover: null,
    status: "published",
  },
  {
    id: "news-partenariat-universites",
    slug: "partenariat-universites",
    title: "Des ateliers bientôt sur les campus",
    excerpt:
      "Guinea AI a signé des conventions avec des établissements d'enseignement supérieur. Les étudiants pourront y suivre des ateliers et être accompagnés sur leurs projets.",
    body: "Guinea AI a signé des conventions de partenariat avec des établissements d'enseignement supérieur.\n\nDes ateliers auront lieu directement sur les campus. Les étudiants qui utilisent l'IA dans leur projet de fin d'études pourront aussi être suivis par un membre de la communauté.",
    publishedAt: "2026-09-03T09:00:00Z",
    category: "Partenariats",
    author: "Bureau de Guinea AI",
    cover: null,
    status: "published",
  },
  {
    id: "news-appel-projets",
    slug: "appel-projets",
    title: "Les premiers projets accompagnés sont connus",
    excerpt:
      "Ils touchent à la santé, à l'éducation et à l'environnement. Chaque équipe travaille maintenant avec un mentor.",
    body: "Le premier appel à projets de Guinea AI, lancé en juin, est clos.\n\nLes équipes retenues commencent à cadrer leur projet avec un mentor de la communauté.",
    publishedAt: "2026-07-18T09:00:00Z",
    category: "Projets",
    author: "Département Produits et Projets IA",
    cover: null,
    status: "published",
  },
  {
    id: "news-bilan-lancement",
    slug: "bilan-lancement",
    title: "Retour sur le lancement de Guinea AI",
    excerpt: "Le 14 juin, la communauté s'est présentée publiquement à Conakry.",
    body: "Le 14 juin 2026, Guinea AI s'est présentée publiquement à Conakry.\n\nLa feuille de route tient en deux priorités : former aux outils d'IA et aider des projets locaux à aboutir.",
    publishedAt: "2026-06-16T09:00:00Z",
    category: "Activités",
    author: "Équipe Guinea AI",
    cover: null,
    status: "published",
  },
];

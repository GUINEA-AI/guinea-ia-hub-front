import type { News } from "./schema";

// Données de la maquette (lignes 495 à 508), dates et hackathon alignés sur les événements simulés.
export const mockNews: News[] = [
  {
    id: "news-hackathon-annonce",
    slug: "hackathon-annonce",
    title: "Guinea IA lance son premier hackathon consacré à l'agriculture",
    excerpt:
      "Les inscriptions sont ouvertes pour 48 heures de conception de solutions IA avec des producteurs et des experts du secteur.",
    body: "Guinea IA organise les 23 et 24 janvier 2027 son premier hackathon, consacré aux usages de l'intelligence artificielle dans l'agriculture guinéenne.\n\nLes participants travailleront en équipes pluridisciplinaires, développeurs, data scientists, agronomes et étudiants, sur des défis proposés par des coopératives agricoles : conseil aux producteurs, prévision des récoltes et accès aux marchés.\n\nLes équipes lauréates bénéficieront d'un accompagnement de six mois par la communauté pour transformer leur prototype en projet pilote.",
    publishedAt: "2026-10-28T09:00:00Z",
    category: "Événements",
    author: "Équipe Guinea IA",
    cover: null,
    status: "published",
  },
  {
    id: "news-partenariat-universites",
    slug: "partenariat-universites",
    title: "Signature de partenariats avec trois établissements d'enseignement supérieur",
    excerpt:
      "Ces accords prévoient des ateliers réguliers, l'accès aux ressources de la communauté et l'accompagnement de projets étudiants.",
    body: "Guinea IA a signé des conventions de partenariat avec trois établissements d'enseignement supérieur.\n\nCes accords prévoient l'organisation d'ateliers mensuels sur les campus, l'ouverture des ressources de la communauté aux étudiants et l'accompagnement de projets de fin d'études utilisant l'IA.",
    publishedAt: "2026-09-03T09:00:00Z",
    category: "Partenariats",
    author: "Bureau de Guinea IA",
    cover: null,
    status: "published",
  },
  {
    id: "news-appel-projets",
    slug: "appel-projets",
    title: "Appel à projets : 12 initiatives retenues pour l'accompagnement",
    excerpt:
      "Santé, éducation, environnement : les projets sélectionnés entrent en phase de cadrage avec les mentors de la communauté.",
    body: "Lancé en juin, le premier appel à projets de Guinea IA a reçu plus de 60 candidatures.\n\nDouze initiatives ont été retenues. Elles bénéficient d'un accompagnement méthodologique, technique et d'une mise en relation avec des partenaires.",
    publishedAt: "2026-07-18T09:00:00Z",
    category: "Projets",
    author: "Département Produits et Projets IA",
    cover: null,
    status: "published",
  },
  {
    id: "news-bilan-lancement",
    slug: "bilan-lancement",
    title: "Retour sur le lancement officiel de Guinea IA",
    excerpt:
      "Plus de 300 participants ont assisté à la présentation de la vision et de la feuille de route de la communauté.",
    body: "Le 14 juin 2026, Guinea IA a présenté publiquement sa vision : faire de l'intelligence artificielle un levier accessible, utile et responsable pour le développement de la Guinée.\n\nLa feuille de route s'articule autour de trois axes : former, accompagner des projets et fédérer les acteurs de l'écosystème.",
    publishedAt: "2026-06-16T09:00:00Z",
    category: "Activités",
    author: "Équipe Guinea IA",
    cover: null,
    status: "published",
  },
];

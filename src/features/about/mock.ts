import type { AboutPage } from "./schema";

// Textes validés de la maquette, au format de l'API (HTML par section). Les noms des responsables
// seront saisis dans le back-office : les fiches de l'équipe restent des pôles en attendant.
export const mockAboutPage: AboutPage = {
  sections: [
    {
      key: "qui-sommes-nous",
      title: "Qui sommes-nous ?",
      content:
        "<p>Guinea AI est une communauté de personnes qui s'intéressent à l'intelligence artificielle en Guinée, débutants comme spécialistes. Nous nous retrouvons pour apprendre et pour monter des projets.</p>",
      position: 0,
    },
    {
      key: "vision",
      title: "Notre vision",
      content:
        "<p>L'IA ne doit pas rester l'affaire de quelques spécialistes. En Guinée, n'importe qui devrait pouvoir la comprendre et s'en servir dans son travail.</p>",
      position: 1,
    },
    {
      key: "mission",
      title: "Notre mission",
      content:
        "<p>Former les gens aux outils d'IA et aider ceux qui ont un projet à le mener jusqu'au bout. Pour y arriver, nous mettons en contact étudiants, entreprises et universités.</p>",
      position: 2,
    },
    {
      key: "valeurs",
      title: "Nos valeurs",
      content:
        "<ul><li><strong>Accessible</strong> : expliquer l'IA sans jargon, pour que chacun puisse s'en servir.</li><li><strong>Utile</strong> : partir d'un besoin réel, rencontré ici, avant de choisir un outil.</li><li><strong>Éthique</strong> : respecter les personnes et leurs données.</li><li><strong>Responsable</strong> : être honnête sur les limites et les risques des outils.</li><li><strong>Performance</strong> : un projet compte s'il améliore vraiment le travail de quelqu'un.</li></ul>",
      position: 3,
    },
    {
      key: "objectifs",
      title: "Nos objectifs",
      content:
        "<ul><li>Former le plus de monde possible aux outils d'IA</li><li>Accompagner des projets qui répondent à des besoins locaux</li><li>Ouvrir des antennes hors de Conakry</li><li>Produire des ressources en langues nationales</li></ul>",
      position: 4,
    },
    {
      key: "activites",
      title: "Nos activités",
      content:
        "<ul><li>Ateliers et formations, en salle ou en ligne</li><li>Hackathons et appels à projets</li><li>Aide technique aux porteurs de projets</li><li>Articles et séances de sensibilisation</li></ul>",
      position: 5,
    },
  ],
  team: [
    ["presidence", "Bureau exécutif", "Présidence"],
    ["formation", "Responsable", "Pôle Formation"],
    ["projets", "Responsable du département", "Produits et Projets IA"],
    ["partenariats", "Responsable", "Partenariats"],
    ["communication", "Responsable", "Communication"],
    ["antennes", "Coordination", "Antennes régionales"],
    ["conseil", "Chercheurs et experts", "Conseil scientifique"],
    ["secretariat", "Administration", "Secrétariat général"],
  ].map(([id, positionTitle, team], position) => ({
    id,
    fullName: team,
    positionTitle,
    team: null,
    photoUrl: null,
    linkedinUrl: null,
    shortBio: null,
    position,
  })),
};

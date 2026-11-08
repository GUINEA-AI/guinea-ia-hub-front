import type { TeamMember } from "./components/team-grid";

// Pôles de la maquette (ligne 693). Les noms et photos viendront du back-office (S4).
export const mockTeam: TeamMember[] = [
  { id: "presidence", role: "Présidence", detail: "Bureau exécutif", initials: "PR" },
  { id: "formation", role: "Pôle Formation", detail: "Responsable", initials: "FO" },
  {
    id: "projets",
    role: "Produits et Projets IA",
    detail: "Responsable du département",
    initials: "PP",
  },
  { id: "partenariats", role: "Partenariats", detail: "Responsable", initials: "PA" },
  { id: "communication", role: "Communication", detail: "Responsable", initials: "CO" },
  { id: "antennes", role: "Antennes régionales", detail: "Coordination", initials: "AR" },
  { id: "conseil", role: "Conseil scientifique", detail: "Chercheurs et experts", initials: "CS" },
  { id: "secretariat", role: "Secrétariat général", detail: "Administration", initials: "SG" },
];

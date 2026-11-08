import type { TeamMember } from "./components/team-grid";

// Pôles de la maquette (ligne 693). Les noms des responsables viendront du back-office (S4).
export const mockTeam: TeamMember[] = [
  { id: "presidence", role: "Présidence", detail: "Bureau exécutif" },
  { id: "formation", role: "Pôle Formation", detail: "Responsable" },
  { id: "projets", role: "Produits et Projets IA", detail: "Responsable du département" },
  { id: "partenariats", role: "Partenariats", detail: "Responsable" },
  { id: "communication", role: "Communication", detail: "Responsable" },
  { id: "antennes", role: "Antennes régionales", detail: "Coordination" },
  { id: "conseil", role: "Conseil scientifique", detail: "Chercheurs et experts" },
  { id: "secretariat", role: "Secrétariat général", detail: "Administration" },
];

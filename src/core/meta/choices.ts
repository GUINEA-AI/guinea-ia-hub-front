import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import type { ModuleId } from "@/config/modules";
import { apiGet } from "@/core/api/client";
import { isMockMode } from "@/core/api/source";

// Listes de valeurs des formulaires publics, partagées avec le backend : `GET /api/v1/meta/choices`.
// Les libellés sont affichés et renvoyés tels quels.

export const choicesSchema = z.object({
  cities: z.array(z.string()),
  interestDomains: z.array(z.string()),
  aiLevels: z.array(z.string()),
  contactSubjects: z.array(z.string()),
  partnershipTypes: z.array(z.string()),
});
export type Choices = z.output<typeof choicesSchema>;

/** Les listes du backend au moment de l'écriture du front : repli si l'API ne répond pas. */
export const fallbackChoices: Choices = {
  cities: [
    "Conakry",
    "Kindia",
    "Boké",
    "Mamou",
    "Labé",
    "Faranah",
    "Kankan",
    "N'Zérékoré",
    "Autre",
  ],
  interestDomains: [
    "IA pour débutants",
    "IA générative",
    "Prompt engineering",
    "Productivité",
    "Entrepreneuriat",
    "Développement",
    "Data",
    "Machine Learning",
    "Éthique",
    "IA et entreprises",
  ],
  aiLevels: ["Débutant", "Intermédiaire", "Avancé"],
  contactSubjects: [
    "Information",
    "Partenariat",
    "Projet",
    "Événement",
    "Formation",
    "Média",
    "Autre",
  ],
  partnershipTypes: [
    "Formation des équipes",
    "Accompagnement de projets",
    "Mise à disposition de données",
    "Financement / mécénat",
    "Co-organisation d'événements",
    "Partenariat académique",
    "Autre",
  ],
};

async function fetchChoices(): Promise<Choices> {
  "use cache";
  cacheLife("days");
  cacheTag("choices");
  return apiGet("/v1/meta/choices", choicesSchema);
}

/**
 * Les listes des formulaires du module ; ne lève jamais : un formulaire reste utilisable sans
 * l'API. En données simulées, l'API n'est pas appelée.
 */
export async function loadChoices(module: ModuleId): Promise<Choices> {
  if (isMockMode(module)) return fallbackChoices;
  try {
    return await fetchChoices();
  } catch {
    return fallbackChoices;
  }
}

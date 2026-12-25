import { z } from "zod";
import { mediaUrlSchema } from "@/core/api/types";

// Contrat du backend (guinee-ia-back/app/schemas/site/site.py) : AboutPageOut.

/** Les six sections de la page, dans l'ordre du cahier des charges (§7). */
export const aboutSectionKeySchema = z.enum([
  "qui-sommes-nous",
  "vision",
  "mission",
  "valeurs",
  "objectifs",
  "activites",
]);
export type AboutSectionKey = z.output<typeof aboutSectionKeySchema>;

export const aboutSectionSchema = z.object({
  key: aboutSectionKeySchema,
  title: z.string().min(1),
  /** HTML nettoyé par le backend ; vide tant que la section n'a pas été rédigée. */
  content: z.string(),
  position: z.number().int(),
});
export type AboutSection = z.output<typeof aboutSectionSchema>;

export const teamMemberSchema = z.object({
  id: z.string().min(1),
  fullName: z.string().min(1),
  /** Fonction, par exemple « Responsable du pôle Formation ». */
  positionTitle: z.string().min(1),
  /** Pôle ou bureau. */
  team: z.string().nullable(),
  photoUrl: mediaUrlSchema.nullable(),
  linkedinUrl: z.string().nullable(),
  shortBio: z.string().nullable(),
  position: z.number().int(),
});
export type TeamMember = z.output<typeof teamMemberSchema>;

/** Page À propos en un seul appel : `GET /api/v1/about`. */
export const aboutPageSchema = z.object({
  sections: z.array(aboutSectionSchema),
  team: z.array(teamMemberSchema),
});
export type AboutPage = z.output<typeof aboutPageSchema>;

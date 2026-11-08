import { z } from "zod";

/** Chiffres clés de l'accueil : `GET /api/v1/stats`. */
export const statsSchema = z.object({
  members: z.number().int().min(0),
  events: z.number().int().min(0),
  projects: z.number().int().min(0),
  regions: z.number().int().min(0),
});
export type Stats = z.infer<typeof statsSchema>;

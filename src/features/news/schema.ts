import { z } from "zod";
import { imageSchema, isoDateTimeSchema, statusSchema } from "@/core/api/types";

// Contrat proposé au backend en S2. Tant qu'il n'est pas validé, ce schéma fait foi.

/** Élément des listes : `GET /api/v1/news`. */
export const newsSummarySchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  title: z.string().min(1),
  excerpt: z.string(),
  publishedAt: isoDateTimeSchema,
  category: z.string().min(1),
  cover: imageSchema.nullable(),
});
export type NewsSummary = z.infer<typeof newsSummarySchema>;

/** Article complet : `GET /api/v1/news/{slug}`. Le format de `body` (HTML assaini ou Markdown) reste à trancher. */
export const newsSchema = newsSummarySchema.extend({
  body: z.string(),
  author: z.string(),
  status: statusSchema,
});
export type News = z.infer<typeof newsSchema>;

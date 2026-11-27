import { z } from "zod";

// Conventions communes à toutes les ressources de l'API (contrat proposé en S2).

/** Les endpoints publics ne renvoient que `published` ; `draft` et `archived` sont réservés à l'admin. */
export const statusSchema = z.enum(["draft", "published", "archived"]);
export type Status = z.infer<typeof statusSchema>;

/** Date ISO 8601 avec fuseau, par exemple `2026-12-05T09:30:00Z`. */
export const isoDateTimeSchema = z.iso.datetime({ offset: true });

export const imageSchema = z.object({
  url: z.url(),
  alt: z.string().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});
export type Image = z.infer<typeof imageSchema>;

export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

export function paginatedSchema<T extends z.ZodType>(item: T) {
  return z.object({
    items: z.array(item),
    page: z.number().int().min(1),
    pageSize: z.number().int().min(1),
    total: z.number().int().min(0),
  });
}

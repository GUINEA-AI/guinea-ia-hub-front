import { z } from "zod";
import { publicEnv } from "@/lib/public-env";

// Conventions communes à toutes les ressources de l'API. Le backend fait foi : ses schémas sont dans
// guinee-ia-back/app/schemas, et sa documentation sur /docs.

/**
 * Liste fermée dont l'API envoie les libellés (« Présentiel ») : le front les traduit en codes
 * stables (`onsite`), pour que ses textes et sa logique ne dépendent pas de l'orthographe du backend.
 * `codes` donne les options des listes du back-office, `labelOf` le libellé à renvoyer à l'API.
 */
export function labelEnum<const Labels extends Record<string, string>>(labels: Labels) {
  type Label = keyof Labels & string;
  type Code = Labels[Label];
  const values = Object.keys(labels) as [Label, ...Label[]];
  const codes = Object.values(labels) as [Code, ...Code[]];
  const schema = z.enum(values).transform((label): Code => labels[label]);
  return Object.assign(schema, {
    codes,
    labelOf: (code: Code): Label => values[codes.indexOf(code)],
  });
}

/**
 * Statut de publication (`ContentStatus` du backend). Les endpoints publics ne renvoient que les
 * contenus publiés ; les quatre statuts n'apparaissent que dans le back-office.
 */
export const contentStatusSchema = labelEnum({
  Brouillon: "draft",
  Publié: "published",
  Dépublié: "unpublished",
  Archivé: "archived",
});
export type Status = z.output<typeof contentStatusSchema>;

/** Statut déjà traduit en code, pour les données simulées. */
export const statusSchema = z.enum(contentStatusSchema.codes);

/** Date ISO 8601 avec fuseau, par exemple `2026-12-05T09:30:00Z`. */
export const isoDateTimeSchema = z.iso.datetime({ offset: true });

export const imageSchema = z.object({
  url: z.url(),
  alt: z.string().min(1),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});
export type Image = z.infer<typeof imageSchema>;

/**
 * Image envoyée par l'API : adresse https, ou chemin `/media/…` servi par le backend. Le chemin est
 * rendu absolu, pour qu'aucun composant n'ait à connaître l'hôte des médias.
 */
export const mediaUrlSchema = z
  .string()
  .min(1)
  .transform((url) => new URL(url, publicEnv.NEXT_PUBLIC_API_URL).href);

/** Page de résultats, côté front : numéro de page plutôt qu'offset. */
export interface Paginated<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

/** Page de l'API (`items`, `total`, `offset`, `limit`), convertie en page numérotée. */
export function paginatedSchema<T extends z.ZodType>(item: T) {
  return z
    .object({
      items: z.array(item),
      total: z.number().int().min(0),
      offset: z.number().int().min(0),
      limit: z.number().int().min(1),
    })
    .transform(({ items, total, offset, limit }): Paginated<z.output<T>> => ({
      items,
      total,
      pageSize: limit,
      page: Math.floor(offset / limit) + 1,
    }));
}

/** Paramètres de pagination de l'API pour une page numérotée : `offset=10&limit=10` pour la page 2. */
export function pageQuery(page: number, pageSize: number): string {
  return `offset=${(page - 1) * pageSize}&limit=${pageSize}`;
}

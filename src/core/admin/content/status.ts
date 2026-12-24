import { z } from "zod";
import type { Status } from "@/core/api/types";

// Cycle de publication commun aux contenus du back-office (événements, actualités) : statuts,
// changements permis et filtres de liste. Même règles que `CONTENT_TRANSITIONS` du backend.

/** Le contenu, pour accorder les textes : « cet article », « cet événement ». */
export type ContentKind = "event" | "article";

/** Changements de statut, un endpoint chacun (`POST /admin/<ressource>/{id}/publish`…). */
export const statusActionSchema = z.enum(["publish", "unpublish", "archive", "restore"]);
export type StatusAction = z.output<typeof statusActionSchema>;

/** Les changements possibles depuis chaque statut. */
export const STATUS_ACTIONS: Record<Status, readonly StatusAction[]> = {
  draft: ["publish", "archive"],
  published: ["unpublish", "archive"],
  unpublished: ["publish", "archive"],
  archived: ["restore"],
};

/** Seul un contenu jamais publié se supprime ; un contenu déjà publié s'archive (409 sinon). */
export function canDelete(item: Readonly<{ publishedAt: string | null }>): boolean {
  return item.publishedAt === null;
}

/** Statuts dans l'URL des listes, en français : `?statut=brouillon`. */
export const STATUS_PARAMS = {
  brouillon: "draft",
  publie: "published",
  depublie: "unpublished",
  archive: "archived",
} as const satisfies Record<string, Status>;

type StatusParam = keyof typeof STATUS_PARAMS;

const STATUS_TO_PARAM = Object.fromEntries(
  Object.entries(STATUS_PARAMS).map(([param, status]) => [status, param]),
) as Record<Status, StatusParam>;

/** Valeur de `?statut=` pour un statut : `brouillon` pour `draft`. */
export const statusParam = (status: Status) => STATUS_TO_PARAM[status];

/** `?statut=` lu dans l'URL ; une valeur inconnue revient à « tous ». */
export const statusQuerySchema = z
  .enum(Object.keys(STATUS_PARAMS) as [StatusParam, ...StatusParam[]])
  .optional()
  .catch(undefined)
  .transform((param) => param && STATUS_PARAMS[param]);

/** Recherche de l'URL, bornée à la longueur acceptée par l'API. */
export const searchQuerySchema = z
  .string()
  .trim()
  .transform((q) => q.slice(0, 100))
  .catch("");

export const pageQuerySchema = z.coerce.number().int().min(1).catch(1);

/** Taille des pages des listes du back-office. */
export const ADMIN_PAGE_SIZE = 20;

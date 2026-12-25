import { z } from "zod";
import { adminRoutes } from "@/config/navigation";
import {
  pageQuerySchema,
  searchQuerySchema,
  statusParam,
  statusQuerySchema,
} from "@/core/admin/content/status";
import type { Status } from "@/core/api/types";

// Filtres de la liste du back-office, dans l'URL : /fr/admin/actualites?statut=brouillon&categorie=3&q=atelier.

const querySchema = z.object({
  statut: statusQuerySchema,
  categorie: z.coerce.number().int().positive().optional().catch(undefined),
  q: searchQuerySchema,
  page: pageQuerySchema,
});

export type AdminNewsQuery = {
  status?: Status;
  categoryId?: number;
  q: string;
  page: number;
};

export function parseAdminNewsQuery(
  searchParams: Readonly<Record<string, string | string[] | undefined>>,
): AdminNewsQuery {
  const { statut, categorie, q, page } = querySchema.parse(searchParams);
  return { status: statut, categoryId: categorie, q, page };
}

/** Un filtre est actif (hors pagination) : la liste vide propose alors de les effacer. */
export function hasNewsFilters({ status, categoryId, q }: AdminNewsQuery): boolean {
  return Boolean(status || categoryId || q);
}

/** Lien vers la liste, sans paramètre superflu. */
export function adminNewsHref(query: Partial<AdminNewsQuery> = {}): string {
  const params = new URLSearchParams();
  if (query.status) params.set("statut", statusParam(query.status));
  if (query.categoryId) params.set("categorie", String(query.categoryId));
  if (query.q) params.set("q", query.q);
  if (query.page && query.page > 1) params.set("page", String(query.page));
  const search = params.toString();
  return search ? `${adminRoutes.news}?${search}` : adminRoutes.news;
}

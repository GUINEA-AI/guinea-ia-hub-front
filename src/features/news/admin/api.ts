import "server-only";
import { ADMIN_PAGE_SIZE, type StatusAction } from "@/core/admin/content/status";
import { ApiError } from "@/core/api/client";
import { contentStatusSchema, pageQuery, paginatedSchema, type Paginated } from "@/core/api/types";
import { authorizedRequest } from "@/core/auth/dal";
import { articleAdminSchema, type ArticleAdmin } from "../schema";
import type { AdminNewsQuery } from "./query";
import type { ArticleInput } from "./schema";

// Articles du back-office : appels authentifiés, jamais mis en cache, depuis le serveur Next.

const BASE_PATH = "/v1/admin/news";

const articlePath = (id: string) => `${BASE_PATH}/${encodeURIComponent(id)}`;

/** Une page d'articles de tous statuts, filtrée. */
export async function listAdminNews({
  q,
  status,
  categoryId,
  page = 1,
}: Partial<AdminNewsQuery> = {}): Promise<Paginated<ArticleAdmin>> {
  const query = new URLSearchParams(pageQuery(page, ADMIN_PAGE_SIZE));
  if (q) query.set("q", q);
  if (status) query.set("status", contentStatusSchema.labelOf(status));
  if (categoryId) query.set("categoryId", String(categoryId));
  return authorizedRequest("GET", `${BASE_PATH}?${query}`, {
    schema: paginatedSchema(articleAdminSchema),
  });
}

/** Un article, quel que soit son statut, ou `null` si l'identifiant est inconnu. */
export async function getAdminArticle(id: string): Promise<ArticleAdmin | null> {
  try {
    return await authorizedRequest("GET", articlePath(id), { schema: articleAdminSchema });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

/** Crée l'article, toujours en brouillon. */
export async function createArticle(input: ArticleInput): Promise<ArticleAdmin> {
  return authorizedRequest("POST", BASE_PATH, { schema: articleAdminSchema, body: input });
}

/** Modifie seulement les champs envoyés. */
export async function updateArticle(
  id: string,
  changes: Partial<ArticleInput>,
): Promise<ArticleAdmin> {
  return authorizedRequest("PATCH", articlePath(id), { schema: articleAdminSchema, body: changes });
}

/** Supprime un article jamais publié (409 sinon). */
export async function deleteArticle(id: string): Promise<void> {
  await authorizedRequest("DELETE", articlePath(id));
}

/** Publie, dépublie, archive ou remet en brouillon. */
export async function changeArticleStatus(id: string, action: StatusAction): Promise<ArticleAdmin> {
  return authorizedRequest("POST", `${articlePath(id)}/${action}`, { schema: articleAdminSchema });
}

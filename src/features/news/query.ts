import { z } from "zod";

// Paramètres d'URL de la liste des actualités : /fr/actualites?categorie=partenariats&page=2.

const querySchema = z.object({
  // Le slug n'est pas vérifié ici : une catégorie inconnue donne une liste vide, comme l'API.
  categorie: z
    .string()
    .regex(/^[a-z0-9-]{1,80}$/)
    .optional()
    .catch(undefined),
  page: z.coerce.number().int().min(1).catch(1),
});

export type NewsQuery = { category: string | undefined; page: number };

export function parseNewsQuery(
  searchParams: Readonly<Record<string, string | string[] | undefined>>,
): NewsQuery {
  const { categorie, page } = querySchema.parse(searchParams);
  return { category: categorie, page };
}

/** Lien vers une page de la liste, sans paramètre superflu : « /actualites » pour la première page. */
export function newsHref(category: string | undefined, page = 1): string {
  const params = new URLSearchParams();
  if (category) params.set("categorie", category);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/actualites?${query}` : "/actualites";
}

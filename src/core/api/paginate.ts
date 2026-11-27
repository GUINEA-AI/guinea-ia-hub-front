import type { Paginated } from "./types";

/** Découpe une liste comme le ferait l'API. `page` commence à 1. */
export function paginate<T>(items: readonly T[], page = 1, pageSize = 10): Paginated<T> {
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(pageSize) || pageSize < 1) {
    throw new RangeError(`Pagination invalide : page ${page}, pageSize ${pageSize}`);
  }
  const start = (page - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), page, pageSize, total: items.length };
}

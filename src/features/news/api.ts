import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { apiGet, apiGetOrNull } from "@/core/api/client";
import { paginate } from "@/core/api/paginate";
import { isMockMode } from "@/core/api/source";
import { pageQuery, paginatedSchema, type Paginated } from "@/core/api/types";
import { mockNews, mockNewsCategories } from "./mock";
import {
  newsCategorySchema,
  newsSchema,
  newsSummarySchema,
  type News,
  type NewsCategory,
  type NewsSummary,
} from "./schema";

/** Étiquette du cache des pages publiques, invalidée par chaque action du back-office (`updateTag`). */
export const NEWS_CACHE_TAG = "news";
const DEFAULT_PAGE_SIZE = 9;
/** Comme `RELATED_COUNT` du backend. */
const RELATED_COUNT = 3;

type PageOptions = { category?: string; page?: number; pageSize?: number };

// Données simulées : les articles publiés, du plus récent au plus ancien, comme l'API.
function publishedMocks(): NewsSummary[] {
  return mockNews
    .filter((item) => item.status === "Publié")
    .map((item) => newsSummarySchema.parse(item))
    .sort((a, b) => Date.parse(b.publishedAt ?? "") - Date.parse(a.publishedAt ?? ""));
}

/** Une page d'articles publiés, du plus récent au plus ancien, éventuellement d'une catégorie. */
export async function getNews({
  category,
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE,
}: PageOptions = {}): Promise<Paginated<NewsSummary>> {
  "use cache";
  cacheLife("hours");
  cacheTag(NEWS_CACHE_TAG);
  if (isMockMode("news")) {
    const items = publishedMocks().filter((item) => !category || item.category.slug === category);
    return paginate(items, page, pageSize);
  }
  const filter = category ? `category=${encodeURIComponent(category)}&` : "";
  return apiGet(
    `/v1/news?${filter}${pageQuery(page, pageSize)}`,
    paginatedSchema(newsSummarySchema),
  );
}

/** Dernières actualités publiées, de la plus récente à la plus ancienne. */
export async function getLatestNews({ limit = 3 }: { limit?: number } = {}) {
  return (await getNews({ pageSize: limit })).items;
}

/** Catégories, triées par nom. */
export async function getNewsCategories(): Promise<NewsCategory[]> {
  "use cache";
  cacheLife("days");
  cacheTag(NEWS_CACHE_TAG);
  if (isMockMode("news")) return mockNewsCategories;
  return apiGet("/v1/news/categories", z.array(newsCategorySchema));
}

/** Article publié, ou `null` si le slug est inconnu. */
export async function getNewsBySlug(slug: string): Promise<News | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(NEWS_CACHE_TAG);
  if (isMockMode("news")) {
    const article = mockNews.find((item) => item.slug === slug && item.status === "Publié");
    if (!article) return null;
    const related = publishedMocks()
      .filter((item) => item.slug !== slug)
      .slice(0, RELATED_COUNT);
    return newsSchema.parse({ ...article, related });
  }
  return apiGetOrNull(`/v1/news/${encodeURIComponent(slug)}`, newsSchema);
}

import { cacheLife, cacheTag } from "next/cache";
import { apiGet, apiGetOrNull } from "@/core/api/client";
import { paginate } from "@/core/api/paginate";
import { isMockMode } from "@/core/api/source";
import { paginatedSchema } from "@/core/api/types";
import { mockNews } from "./mock";
import { newsSchema, newsSummarySchema, type News, type NewsSummary } from "./schema";

const CACHE_TAG = "news";

const byMostRecent = (a: NewsSummary, b: NewsSummary) =>
  Date.parse(b.publishedAt) - Date.parse(a.publishedAt);

/** Dernières actualités publiées, de la plus récente à la plus ancienne. */
export async function getLatestNews({ limit = 3 }: { limit?: number } = {}): Promise<
  NewsSummary[]
> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAG);
  if (isMockMode("news")) {
    const news = mockNews
      .filter((item) => item.status === "published")
      .map((item) => newsSummarySchema.parse(item))
      .sort(byMostRecent);
    return paginate(news, 1, limit).items;
  }
  const page = await apiGet(
    `/v1/news?page=1&pageSize=${limit}`,
    paginatedSchema(newsSummarySchema),
  );
  return page.items;
}

/** Article publié, ou `null` si le slug est inconnu. */
export async function getNewsBySlug(slug: string): Promise<News | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAG);
  if (isMockMode("news")) {
    return mockNews.find((item) => item.slug === slug && item.status === "published") ?? null;
  }
  return apiGetOrNull(`/v1/news/${encodeURIComponent(slug)}`, newsSchema);
}

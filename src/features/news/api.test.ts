import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/core/api/client";
import { stubFetch } from "@/test/api";
import { jsonResponse, makeArticlePayload, makeNews, makeNewsCategory } from "@/test/factories";
import { getLatestNews, getNews, getNewsBySlug, getNewsCategories } from "./api";
import type { ArticleAdminPayload } from "./schema";

const projects = makeNewsCategory({ id: 4, name: "Projets", slug: "projets" });
const state = vi.hoisted(() => ({ mockMode: true, news: [] as ArticleAdminPayload[] }));
vi.mock("@/core/api/source", () => ({ isMockMode: () => state.mockMode }));
vi.mock("./mock", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./mock")>()),
  get mockNews() {
    return state.news;
  },
}));

describe("news api, données simulées", () => {
  beforeEach(() => {
    state.mockMode = true;
    state.news = [
      makeArticlePayload({ slug: "juin", publishedAt: "2026-06-16T09:00:00Z" }),
      makeArticlePayload({ slug: "octobre", publishedAt: "2026-10-28T09:00:00Z" }),
      makeArticlePayload({ slug: "brouillon", publishedAt: null, status: "Brouillon" }),
      makeArticlePayload({
        slug: "septembre",
        publishedAt: "2026-09-03T09:00:00Z",
        category: projects,
      }),
      makeArticlePayload({ slug: "juillet", publishedAt: "2026-07-18T09:00:00Z" }),
    ];
  });

  it("renvoie les trois dernières actualités publiées, les plus récentes d'abord", async () => {
    const news = await getLatestNews();
    expect(news.map((item) => item.slug)).toEqual(["octobre", "septembre", "juillet"]);
    expect(news[0]).not.toHaveProperty("content");
  });

  it("pagine et filtre par catégorie", async () => {
    await expect(getNews({ page: 2, pageSize: 3 })).resolves.toMatchObject({
      page: 2,
      total: 4,
      items: [expect.objectContaining({ slug: "juin" })],
    });
    const filtered = await getNews({ category: "projets" });
    expect(filtered.items.map((item) => item.slug)).toEqual(["septembre"]);
  });

  it("trouve un article publié avec d'autres actualités, pas un brouillon", async () => {
    const article = await getNewsBySlug("juin");
    expect(article).toMatchObject({ slug: "juin", content: "<p>Corps</p>" });
    expect(article?.related.map((item) => item.slug)).toEqual(["octobre", "septembre", "juillet"]);
    await expect(getNewsBySlug("brouillon")).resolves.toBeNull();
  });

  it("liste les catégories du backend", async () => {
    const categories = await getNewsCategories();
    expect(categories.map((item) => item.name)).toContain("Partenariats");
  });
});

describe("news api, mode API", () => {
  beforeEach(() => {
    state.mockMode = false;
  });

  it("demande une page, avec la catégorie si besoin", async () => {
    const fetchMock = stubFetch();
    fetchMock.mockImplementation(async () =>
      jsonResponse({ items: [makeNews({ slug: "octobre" })], total: 4, offset: 0, limit: 2 }),
    );

    await expect(getLatestNews({ limit: 2 })).resolves.toHaveLength(1);
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/api/v1/news?offset=0&limit=2");

    await getNews({ category: "projets", page: 2, pageSize: 2 });
    expect(fetchMock.mock.calls[1][0]).toBe(
      "http://localhost:8000/api/v1/news?category=projets&offset=2&limit=2",
    );
  });

  it("lève une ApiError si une date n'a pas de fuseau", async () => {
    const item = makeNews({ publishedAt: "2026-10-28" });
    stubFetch().mockResolvedValue(jsonResponse({ items: [item], total: 1, offset: 0, limit: 3 }));

    await expect(getLatestNews()).rejects.toBeInstanceOf(ApiError);
  });

  it("demande un article par son slug, et les catégories", async () => {
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValueOnce(jsonResponse(makeNews({ slug: "octobre" })));
    fetchMock.mockResolvedValueOnce(jsonResponse([projects]));

    await expect(getNewsBySlug("octobre")).resolves.toMatchObject({ slug: "octobre" });
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/api/v1/news/octobre");
    await expect(getNewsCategories()).resolves.toEqual([projects]);
    expect(fetchMock.mock.calls[1][0]).toBe("http://localhost:8000/api/v1/news/categories");
  });
});

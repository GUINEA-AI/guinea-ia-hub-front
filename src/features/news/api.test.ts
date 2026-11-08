import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/core/api/client";
import { stubFetch } from "@/test/api";
import { jsonResponse, makeNews } from "@/test/factories";
import { getLatestNews, getNewsBySlug } from "./api";
import type { News } from "./schema";

const state = vi.hoisted(() => ({ mockMode: true, news: [] as News[] }));
vi.mock("@/core/api/source", () => ({ isMockMode: () => state.mockMode }));
vi.mock("./mock", () => ({
  get mockNews() {
    return state.news;
  },
}));

describe("news api, données simulées", () => {
  beforeEach(() => {
    state.mockMode = true;
    state.news = [
      makeNews({ slug: "juin", publishedAt: "2026-06-16T09:00:00Z" }),
      makeNews({ slug: "octobre", publishedAt: "2026-10-28T09:00:00Z" }),
      makeNews({ slug: "brouillon", publishedAt: "2026-11-01T09:00:00Z", status: "draft" }),
      makeNews({ slug: "septembre", publishedAt: "2026-09-03T09:00:00Z" }),
      makeNews({ slug: "juillet", publishedAt: "2026-07-18T09:00:00Z" }),
    ];
  });

  it("renvoie les trois dernières actualités publiées, les plus récentes d'abord", async () => {
    const news = await getLatestNews();
    expect(news.map((item) => item.slug)).toEqual(["octobre", "septembre", "juillet"]);
    expect(news[0]).not.toHaveProperty("body");
  });

  it("respecte la limite", async () => {
    await expect(getLatestNews({ limit: 1 })).resolves.toHaveLength(1);
  });

  it("trouve un article publié, pas un brouillon", async () => {
    await expect(getNewsBySlug("juin")).resolves.toMatchObject({ slug: "juin" });
    await expect(getNewsBySlug("brouillon")).resolves.toBeNull();
  });
});

describe("news api, mode API", () => {
  beforeEach(() => {
    state.mockMode = false;
  });

  it("demande la première page", async () => {
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValue(
      jsonResponse({ items: [makeNews({ slug: "octobre" })], page: 1, pageSize: 2, total: 4 }),
    );

    await expect(getLatestNews({ limit: 2 })).resolves.toHaveLength(1);
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/api/v1/news?page=1&pageSize=2");
  });

  it("lève une ApiError si une date n'a pas de fuseau", async () => {
    const item = makeNews({ publishedAt: "2026-10-28" });
    stubFetch().mockResolvedValue(jsonResponse({ items: [item], page: 1, pageSize: 3, total: 1 }));

    await expect(getLatestNews()).rejects.toBeInstanceOf(ApiError);
  });

  it("demande un article par son slug", async () => {
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValue(jsonResponse(makeNews({ slug: "octobre" })));

    await expect(getNewsBySlug("octobre")).resolves.toMatchObject({ slug: "octobre" });
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/api/v1/news/octobre");
  });
});

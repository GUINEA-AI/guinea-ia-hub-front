import { beforeEach, describe, expect, it, vi } from "vitest";
import { ACCESS_COOKIE } from "@/core/auth/tokens";
import { stubFetch } from "@/test/api";
import { jsonResponse, makeArticlePayload } from "@/test/factories";
import { fakeRequest } from "@/test/request";
import { getAdminArticle, listAdminNews } from "./api";

vi.mock("next/headers", () => import("@/test/request").then((m) => m.nextHeaders));

const API = "http://localhost:8000/api/v1/admin/news";
let fetchMock: ReturnType<typeof stubFetch>;

describe("API des actualités du back-office", () => {
  beforeEach(() => {
    fakeRequest.reset();
    fakeRequest.cookies.set(ACCESS_COOKIE, "acces");
    fetchMock = stubFetch();
  });

  it("liste une page filtrée, avec les libellés du backend", async () => {
    fetchMock.mockImplementation(async () =>
      jsonResponse({ items: [makeArticlePayload()], total: 21, offset: 20, limit: 20 }),
    );

    const page = await listAdminNews({ q: "campus", status: "draft", categoryId: 3, page: 2 });

    expect(page).toMatchObject({ page: 2, total: 21 });
    expect(page.items[0]).toMatchObject({ status: "published", category: { name: "Activités" } });
    expect(fetchMock.mock.calls[0][0]).toBe(
      `${API}?offset=20&limit=20&q=campus&status=Brouillon&categoryId=3`,
    );

    await listAdminNews();
    expect(fetchMock.mock.calls[1][0]).toBe(`${API}?offset=0&limit=20`);
  });

  it("renvoie un article, ou null s'il est inconnu", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(makeArticlePayload({ id: "art-1" })));
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ error: { code: "introuvable", message: "Introuvable." } }, 404),
    );
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ error: { code: "erreur", message: "Panne." } }, 500),
    );

    await expect(getAdminArticle("art-1")).resolves.toMatchObject({ id: "art-1" });
    expect(fetchMock.mock.calls[0][0]).toBe(`${API}/art-1`);
    await expect(getAdminArticle("inconnu")).resolves.toBeNull();
    await expect(getAdminArticle("art-1")).rejects.toMatchObject({ status: 500 });
  });
});

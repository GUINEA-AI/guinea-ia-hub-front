import { updateTag } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { StatusAction } from "@/core/admin/content/status";
import { getCurrentUser } from "@/core/auth/dal";
import { ACCESS_COOKIE } from "@/core/auth/tokens";
import type { Permission } from "@/core/auth/user";
import { stubFetch } from "@/test/api";
import { makeUser } from "@/test/auth";
import { jsonResponse, makeArticlePayload } from "@/test/factories";
import { fakeRequest } from "@/test/request";
import {
  changeArticleStatusAction,
  createArticleAction,
  deleteArticleAction,
  updateArticleAction,
} from "./actions";
import { toArticleFormValues, type ArticleFormValues } from "./schema";

vi.mock("next/headers", () => import("@/test/request").then((m) => m.nextHeaders));
vi.mock("@/i18n/navigation", () => import("@/test/request").then((m) => m.i18nNavigation));
vi.mock("next-intl/server", () => import("@/test/request").then((m) => m.intlServer));
vi.mock("next/cache", () => ({ updateTag: vi.fn() }));
vi.mock("@/core/auth/dal", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/core/auth/dal")>()),
  getCurrentUser: vi.fn(),
}));

const API = "http://localhost:8000/api/v1/admin/news";
const FORBIDDEN = { ok: false, message: "Votre compte n'a pas le droit de faire cette action." };
const EDITOR: Permission[] = ["news:read", "news:write", "news:publish"];
const READER: Permission[] = ["news:read"];

let fetchMock: ReturnType<typeof stubFetch>;

function signIn(permissions: Permission[] = EDITOR) {
  vi.mocked(getCurrentUser).mockResolvedValue(makeUser({ permissions }));
}

function values(overrides: Partial<ArticleFormValues> = {}): ArticleFormValues {
  return {
    ...toArticleFormValues(),
    title: "Des ateliers sur les campus",
    categoryId: "3",
    content: "<p>Texte</p>",
    ...overrides,
  };
}

function request(index = 0) {
  const [url, init] = fetchMock.mock.calls[index];
  return {
    url,
    method: init?.method,
    body: init?.body ? JSON.parse(String(init.body)) : undefined,
  };
}

describe("actions des actualités", () => {
  beforeEach(() => {
    fakeRequest.reset();
    fakeRequest.cookies.set(ACCESS_COOKIE, "acces");
    fetchMock = stubFetch();
    vi.mocked(updateTag).mockClear();
    signIn();
  });

  it("crée le brouillon, rafraîchit le site et ouvre sa page", async () => {
    fetchMock.mockResolvedValue(jsonResponse(makeArticlePayload({ id: "art-9" }), 201));

    await expect(createArticleAction("fr", values())).rejects.toMatchObject({
      href: "/admin/actualites/art-9",
    });
    expect(request()).toMatchObject({
      url: API,
      method: "POST",
      body: { title: "Des ateliers sur les campus", categoryId: 3, authorName: "Équipe Guinea IA" },
    });
    expect(updateTag).toHaveBeenCalledWith("news");
  });

  it("revalide le formulaire, sans appeler l'API", async () => {
    await expect(
      createArticleAction("fr", values({ title: "", categoryId: "", content: "<p> </p>" })),
    ).resolves.toEqual({
      ok: false,
      message: "Certains champs sont à corriger.",
      fieldErrors: {
        title: "Ce champ est obligatoire.",
        categoryId: "Ce champ est obligatoire.",
        content: "Ce champ est obligatoire.",
      },
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("n'envoie que les champs modifiés, et rien sans modification", async () => {
    fetchMock.mockResolvedValue(jsonResponse(makeArticlePayload({ id: "art-1" })));

    await expect(
      updateArticleAction("fr", "art-1", {
        values: values({ excerpt: "Neuf" }),
        dirty: ["excerpt"],
      }),
    ).resolves.toEqual({ ok: true, message: "Modifications enregistrées." });
    expect(request()).toEqual({ url: `${API}/art-1`, method: "PATCH", body: { excerpt: "Neuf" } });

    await expect(
      updateArticleAction("fr", "art-1", { values: values(), dirty: [] }),
    ).resolves.toEqual({ ok: true, message: "Aucune modification à enregistrer." });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["publish", "Article publié : il est en ligne."],
    ["unpublish", "Article dépublié : il n'est plus sur le site."],
    ["archive", "Article archivé."],
    ["restore", "Article remis en brouillon."],
  ] as const)("change le statut : %s", async (action, message) => {
    fetchMock.mockResolvedValue(jsonResponse(makeArticlePayload()));

    await expect(changeArticleStatusAction("fr", "art-1", action)).resolves.toEqual({
      ok: true,
      message,
    });
    expect(request()).toMatchObject({ url: `${API}/art-1/${action}`, method: "POST" });
  });

  it("refuse une action de statut inconnue", async () => {
    await expect(
      changeArticleStatusAction("fr", "art-1", "delete" as StatusAction),
    ).resolves.toMatchObject({ ok: false });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("supprime le brouillon et revient à la liste", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await expect(deleteArticleAction("fr", "art-1")).rejects.toMatchObject({
      href: "/admin/actualites",
    });
    expect(request()).toMatchObject({ url: `${API}/art-1`, method: "DELETE" });
  });

  it("refuse chaque action sans le droit correspondant", async () => {
    signIn(READER);
    const form = { values: values(), dirty: ["title"] };

    await expect(createArticleAction("fr", values())).resolves.toEqual(FORBIDDEN);
    await expect(updateArticleAction("fr", "art-1", form)).resolves.toEqual(FORBIDDEN);
    await expect(changeArticleStatusAction("fr", "art-1", "publish")).resolves.toEqual(FORBIDDEN);
    await expect(deleteArticleAction("fr", "art-1")).resolves.toEqual(FORBIDDEN);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

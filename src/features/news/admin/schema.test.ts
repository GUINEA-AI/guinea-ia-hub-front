import { describe, expect, it } from "vitest";
import { articleAdminSchema } from "../schema";
import { makeArticlePayload } from "@/test/factories";
import { adminNewsHref, hasNewsFilters, parseAdminNewsQuery } from "./query";
import { articleInputSchema, toArticleFormValues, type ArticleFormValues } from "./schema";

const values = (overrides: Partial<ArticleFormValues> = {}): ArticleFormValues => ({
  ...toArticleFormValues(),
  title: "Titre",
  categoryId: "2",
  content: "<p>Texte</p>",
  ...overrides,
});

function errorsOf(overrides: Partial<ArticleFormValues>) {
  const result = articleInputSchema.safeParse(values(overrides));
  return Object.fromEntries((result.error?.issues ?? []).map((i) => [i.path.join("."), i.message]));
}

describe("articleInputSchema", () => {
  it("convertit le formulaire au format de l'API", () => {
    expect(articleInputSchema.parse(values({ excerpt: " ", metaTitle: "SEO" }))).toEqual({
      title: "Titre",
      excerpt: null,
      categoryId: 2,
      authorName: "Équipe Guinea IA",
      isFeatured: false,
      content: "<p>Texte</p>",
      coverImageUrl: null,
      metaTitle: "SEO",
      metaDescription: null,
    });
  });

  it("signale les champs invalides", () => {
    expect(
      errorsOf({
        title: "ab",
        excerpt: "a".repeat(301),
        categoryId: "x",
        authorName: "A",
        content: "<p></p>",
        coverImageUrl: "javascript:alert(1)",
        metaTitle: "a".repeat(71),
      }),
    ).toEqual({
      title: "titleLength",
      excerpt: "excerptLength",
      categoryId: "required",
      authorName: "authorLength",
      content: "required",
      coverImageUrl: "imageUrl",
      metaTitle: "metaTitleLength",
    });
  });

  it("reprend les valeurs d'un article existant", () => {
    const article = articleAdminSchema.parse(
      makeArticlePayload({ excerpt: null, metaTitle: "SEO", coverImageUrl: "/media/a.webp" }),
    );
    expect(toArticleFormValues(article)).toMatchObject({
      excerpt: "",
      categoryId: "1",
      metaTitle: "SEO",
      coverImageUrl: "http://localhost:8000/media/a.webp",
    });
  });
});

describe("filtres de la liste", () => {
  it("lit et écrit les filtres de l'URL", () => {
    const query = parseAdminNewsQuery({ statut: "publie", categorie: "3", q: " ia ", page: "2" });
    expect(query).toEqual({ status: "published", categoryId: 3, q: "ia", page: 2 });
    expect(hasNewsFilters(query)).toBe(true);
    expect(adminNewsHref(query)).toBe("/admin/actualites?statut=publie&categorie=3&q=ia&page=2");
  });

  it("ignore les valeurs inconnues", () => {
    const query = parseAdminNewsQuery({ statut: "x", categorie: "-1", page: "0" });
    expect(query).toEqual({ status: undefined, categoryId: undefined, q: "", page: 1 });
    expect(hasNewsFilters(query)).toBe(false);
    expect(adminNewsHref()).toBe("/admin/actualites");
  });
});

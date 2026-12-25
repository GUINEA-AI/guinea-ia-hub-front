import { describe, expect, it } from "vitest";
import { makeArticlePayload, makeNews } from "@/test/factories";
import { mockNews, mockNewsCategories } from "./mock";
import { articleAdminSchema, newsCategorySchema, newsSchema } from "./schema";

describe("newsSchema", () => {
  it("rend absolue l'adresse d'une couverture envoyée", () => {
    const news = newsSchema.parse(makeNews({ coverImageUrl: "/media/news/a.jpg" }));
    expect(news.coverImageUrl).toBe("http://localhost:8000/media/news/a.jpg");
  });

  it("refuse un article sans slug ou sans catégorie", () => {
    expect(newsSchema.safeParse({ ...makeNews(), slug: "" }).success).toBe(false);
    expect(newsSchema.safeParse({ ...makeNews(), category: "Activités" }).success).toBe(false);
  });
});

describe("articleAdminSchema", () => {
  it("traduit le statut et accepte un brouillon jamais publié", () => {
    const article = articleAdminSchema.parse(
      makeArticlePayload({ status: "Brouillon", publishedAt: null }),
    );
    expect(article).toMatchObject({ status: "draft", publishedAt: null });
  });
});

describe("données simulées", () => {
  it("respectent le contrat", () => {
    expect(mockNews.every((item) => articleAdminSchema.safeParse(item).success)).toBe(true);
    expect(mockNewsCategories.every((item) => newsCategorySchema.safeParse(item).success)).toBe(
      true,
    );
  });
});

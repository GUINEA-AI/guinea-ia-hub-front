import { describe, expect, it } from "vitest";
import { makeNews } from "@/test/factories";
import { mockNews } from "./mock";
import { newsSchema } from "./schema";

describe("newsSchema", () => {
  it("accepte un article avec une couverture décrite", () => {
    const cover = {
      url: "https://media.guinea-ia.org/a.jpg",
      alt: "Atelier",
      width: 1200,
      height: 600,
    };
    expect(newsSchema.safeParse(makeNews({ cover })).success).toBe(true);
  });

  it("refuse un article sans slug", () => {
    expect(newsSchema.safeParse({ ...makeNews(), slug: "" }).success).toBe(false);
  });

  it("valide les données simulées", () => {
    expect(mockNews.every((item) => newsSchema.safeParse(item).success)).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import { newsHref, parseNewsQuery } from "./query";

describe("parseNewsQuery", () => {
  it("lit la catégorie et la page", () => {
    expect(parseNewsQuery({ categorie: "projets", page: "2" })).toEqual({
      category: "projets",
      page: 2,
    });
  });

  it("ignore les valeurs mal formées", () => {
    expect(parseNewsQuery({ categorie: "<script>", page: "-1" })).toEqual({
      category: undefined,
      page: 1,
    });
    expect(parseNewsQuery({ categorie: ["a", "b"] })).toEqual({ category: undefined, page: 1 });
  });
});

describe("newsHref", () => {
  it("n'ajoute que les paramètres utiles", () => {
    expect(newsHref(undefined)).toBe("/actualites");
    expect(newsHref("projets")).toBe("/actualites?categorie=projets");
    expect(newsHref(undefined, 2)).toBe("/actualites?page=2");
  });
});

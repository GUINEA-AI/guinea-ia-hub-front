import { describe, expect, it } from "vitest";
import {
  canDelete,
  pageQuerySchema,
  searchQuerySchema,
  STATUS_ACTIONS,
  statusParam,
  statusQuerySchema,
} from "./status";

describe("cycle de publication", () => {
  it("propose les transitions du backend", () => {
    expect(STATUS_ACTIONS).toEqual({
      draft: ["publish", "archive"],
      published: ["unpublish", "archive"],
      unpublished: ["publish", "archive"],
      archived: ["restore"],
    });
  });

  it("ne permet de supprimer qu'un contenu jamais publié", () => {
    expect(canDelete({ publishedAt: null })).toBe(true);
    expect(canDelete({ publishedAt: "2026-11-02T09:00:00Z" })).toBe(false);
  });
});

describe("paramètres d'URL des listes", () => {
  it("traduit les statuts dans les deux sens", () => {
    expect(statusQuerySchema.parse("brouillon")).toBe("draft");
    expect(statusQuerySchema.parse("archive")).toBe("archived");
    expect(statusQuerySchema.parse("supprime")).toBeUndefined();
    expect(statusQuerySchema.parse(undefined)).toBeUndefined();
    expect(statusParam("unpublished")).toBe("depublie");
  });

  it("borne la recherche et la page", () => {
    expect(searchQuerySchema.parse(`  ${"a".repeat(120)} `)).toHaveLength(100);
    expect(searchQuerySchema.parse(["a", "b"])).toBe("");
    expect(pageQuerySchema.parse("3")).toBe(3);
    expect(pageQuerySchema.parse("-2")).toBe(1);
  });
});

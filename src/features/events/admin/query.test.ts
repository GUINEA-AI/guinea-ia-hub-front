import { describe, expect, it } from "vitest";
import { adminEventsHref, hasFilters, parseAdminEventsQuery } from "./query";

describe("filtres de la liste du back-office", () => {
  it("lit les paramètres en français", () => {
    expect(
      parseAdminEventsQuery({ statut: "depublie", periode: "passes", q: "  atelier ", page: "3" }),
    ).toEqual({ status: "unpublished", when: "past", q: "atelier", page: 3 });
  });

  it("retombe sur la liste complète quand un paramètre est absent ou farfelu", () => {
    const all = { status: undefined, when: undefined, q: "", page: 1 };

    expect(parseAdminEventsQuery({})).toEqual(all);
    expect(
      parseAdminEventsQuery({ statut: "supprime", periode: "demain", q: ["a", "b"], page: "-2" }),
    ).toEqual(all);
  });

  it("coupe une recherche trop longue pour l'API", () => {
    expect(parseAdminEventsQuery({ q: "a".repeat(150) }).q).toHaveLength(100);
  });

  it("construit le lien sans paramètre superflu", () => {
    expect(adminEventsHref()).toBe("/admin/evenements");
    expect(adminEventsHref({ q: "", page: 1 })).toBe("/admin/evenements");
    expect(adminEventsHref({ status: "draft", when: "upcoming", q: "IA & data", page: 2 })).toBe(
      "/admin/evenements?statut=brouillon&periode=a-venir&q=IA+%26+data&page=2",
    );
  });

  it("fait l'aller-retour", () => {
    const query = { status: "archived", when: "past", q: "hackathon", page: 4 } as const;
    const search = new URLSearchParams(adminEventsHref(query).split("?")[1]);

    expect(parseAdminEventsQuery(Object.fromEntries(search))).toEqual(query);
  });

  it("repère les filtres actifs, hors pagination", () => {
    expect(hasFilters(parseAdminEventsQuery({ page: "2" }))).toBe(false);
    expect(hasFilters(parseAdminEventsQuery({ statut: "publie" }))).toBe(true);
    expect(hasFilters(parseAdminEventsQuery({ periode: "a-venir" }))).toBe(true);
    expect(hasFilters(parseAdminEventsQuery({ q: "IA" }))).toBe(true);
  });
});

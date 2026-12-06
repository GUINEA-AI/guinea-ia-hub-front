import { describe, expect, it } from "vitest";
import { makeJwt } from "@/test/auth";
import { guardAdmin } from "./guard";
import { isAdminPath, safeNextPath, withoutLocale } from "./paths";

const NOW = Date.parse("2026-12-05T10:00:00Z");
const valid = makeJwt(NOW + 10 * 60_000);
const expired = makeJwt(NOW - 60_000);

describe("guardAdmin", () => {
  it("laisse passer le site public sans regarder la session", () => {
    expect(guardAdmin("/evenements", {}, NOW)).toBe("pass");
    expect(guardAdmin("/administration", {}, NOW)).toBe("pass");
  });

  it("laisse passer le back-office avec un jeton d'accès valide", () => {
    expect(guardAdmin("/admin/evenements", { access: valid }, NOW)).toBe("pass");
  });

  it("rafraîchit quand l'accès a expiré et que le rafraîchissement est valide", () => {
    expect(guardAdmin("/admin", { access: expired, refresh: valid }, NOW)).toBe("refresh");
    expect(guardAdmin("/admin", { refresh: valid }, NOW)).toBe("refresh");
  });

  it("renvoie vers la connexion sans session utilisable", () => {
    expect(guardAdmin("/admin", {}, NOW)).toBe("login");
    expect(guardAdmin("/admin", { access: expired, refresh: expired }, NOW)).toBe("login");
  });

  it("ne garde jamais la page de connexion, et en éloigne un utilisateur connecté", () => {
    expect(guardAdmin("/admin/connexion", {}, NOW)).toBe("pass");
    expect(guardAdmin("/admin/connexion", { refresh: valid }, NOW)).toBe("pass");
    expect(guardAdmin("/admin/connexion", { access: valid }, NOW)).toBe("home");
  });

  it("efface la session refusée par l'API au lieu de renvoyer vers le back-office", () => {
    expect(guardAdmin("/admin/connexion", { access: valid }, NOW, true)).toBe("end");
    expect(guardAdmin("/admin/connexion", {}, NOW, true)).toBe("end");
    expect(guardAdmin("/admin", { access: valid }, NOW, true)).toBe("pass");
  });
});

describe("chemins du back-office", () => {
  it("retire la langue du chemin", () => {
    expect(withoutLocale("/fr/admin/evenements")).toBe("/admin/evenements");
    expect(withoutLocale("/fr")).toBe("/");
    expect(withoutLocale("/admin")).toBe("/admin");
  });

  it("reconnaît le back-office", () => {
    expect(isAdminPath("/admin")).toBe(true);
    expect(isAdminPath("/admin/evenements/12")).toBe(true);
    expect(isAdminPath("/administration")).toBe(false);
  });

  it("n'accepte comme page de retour qu'un chemin interne du back-office", () => {
    expect(safeNextPath("/admin/evenements?statut=draft")).toBe("/admin/evenements?statut=draft");
    expect(safeNextPath("https://pirate.example/admin")).toBe("/admin");
    expect(safeNextPath("//pirate.example/admin")).toBe("/admin");
    expect(safeNextPath("/evenements")).toBe("/admin");
    expect(safeNextPath("/admin/connexion")).toBe("/admin");
    expect(safeNextPath(null)).toBe("/admin");
  });
});

import { describe, expect, it } from "vitest";
import { getPathname } from "@/i18n/navigation";
import { isModuleEnabled, modules, type ModuleId } from "./modules";
import { getNavItems, navItems } from "./navigation";

const PHASE_1_MODULES = ["home", "about", "events", "news", "membership", "contact"];

describe("isModuleEnabled", () => {
  it("active les modules de la Phase 1 et masque Projets et Ressources", () => {
    const ids = Object.keys(modules) as ModuleId[];
    expect(ids.filter(isModuleEnabled)).toEqual(PHASE_1_MODULES);
  });
});

describe("getNavItems", () => {
  it("ne garde que les entrées des modules actifs", () => {
    expect(getNavItems().map((item) => item.module)).toEqual(PHASE_1_MODULES);
  });

  it("renvoie une liste vide si aucun module n'est actif", () => {
    expect(getNavItems(navItems.filter((item) => item.module === "projects"))).toEqual([]);
  });

  it("préfixe les liens avec /fr", () => {
    const paths = getNavItems().map((item) => getPathname({ href: item.href, locale: "fr" }));
    expect(paths).toContain("/fr/evenements");
    expect(paths).toContain("/fr/a-propos");
  });
});

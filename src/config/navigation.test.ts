import { describe, expect, it } from "vitest";
import { getPathname } from "@/i18n/navigation";
import { isModuleEnabled, modules, type ModuleId } from "./modules";
import {
  adminNav,
  footerNav,
  getAdminNav,
  getFooterNav,
  getJoinItem,
  getNavItems,
  joinItem,
  mainNav,
  type NavItem,
} from "./navigation";

const PHASE_1_MODULES = ["home", "about", "events", "news", "membership", "contact", "site"];
const projectsItem: NavItem = { href: "/projets", labelKey: "Nav.projects", module: "projects" };

describe("isModuleEnabled", () => {
  it("active les modules de la Phase 1 et masque Projets et Ressources", () => {
    const ids = Object.keys(modules) as ModuleId[];
    expect(ids.filter(isModuleEnabled)).toEqual(PHASE_1_MODULES);
  });
});

describe("getNavItems", () => {
  it("garde Accueil, À propos, Événements et Actualités dans la navigation principale", () => {
    expect(getNavItems().map((item) => item.labelKey)).toEqual([
      "Nav.home",
      "Nav.about",
      "Nav.events",
      "Nav.news",
    ]);
  });

  it("renvoie une liste vide si aucun module n'est actif", () => {
    expect(getNavItems([projectsItem])).toEqual([]);
  });

  it("préfixe les liens avec /fr", () => {
    const paths = mainNav.map((item) => getPathname({ href: item.href, locale: "fr" }));
    expect(paths).toContain("/fr/evenements");
    expect(paths).toContain("/fr/a-propos");
  });
});

describe("getFooterNav", () => {
  it("retire les liens et les groupes des modules inactifs", () => {
    const groups = getFooterNav([
      ...footerNav,
      { titleKey: "Footer.discover", items: [projectsItem] },
    ]);

    expect(groups).toHaveLength(footerNav.length);
    expect(groups.flatMap((group) => group.items.map((item) => item.href))).toEqual([
      "/a-propos",
      "/evenements",
      "/actualites",
      "/rejoindre",
      "/contact",
    ]);
  });
});

describe("getJoinItem", () => {
  it("renvoie le lien d'adhésion si le module est actif", () => {
    expect(getJoinItem()).toEqual(joinItem);
  });

  it("ne renvoie rien si le module est inactif", () => {
    expect(getJoinItem(projectsItem)).toBeUndefined();
  });
});

describe("getAdminNav", () => {
  it("montre toutes les entrées avec les droits correspondants", () => {
    const groups = getAdminNav({
      permissions: [
        "dashboard:read",
        "events:read",
        "news:read",
        "membership:read",
        "contact:read",
        "site:manage",
        "users:manage",
        "audit:read",
      ],
    });

    expect(groups).toEqual(adminNav);
    expect(
      groups.flatMap((group) =>
        group.items.map((item) => getPathname({ href: item.href, locale: "fr" })),
      ),
    ).toEqual([
      "/fr/admin",
      "/fr/admin/evenements",
      "/fr/admin/actualites",
      "/fr/admin/adhesions",
      "/fr/admin/messages",
      "/fr/admin/a-propos",
      "/fr/admin/equipe",
      "/fr/admin/chiffres-cles",
      "/fr/admin/parametres",
      "/fr/admin/utilisateurs",
      "/fr/admin/roles",
      "/fr/admin/journal",
    ]);
  });

  it("réserve la rubrique Site à « site:manage »", () => {
    const groups = getAdminNav({ permissions: ["dashboard:read", "events:read"] });

    expect(groups.map((group) => group.titleKey)).not.toContain("Admin.nav.groups.site");
  });

  it("masque les entrées sans la permission, et les rubriques vides", () => {
    expect(getAdminNav({ permissions: ["dashboard:read"] })).toEqual([adminNav[0]]);
  });
});

import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { setPathname } from "@/test/pathname";
import { renderWithProviders } from "@/test/render";
import { isActivePath, NavLink } from "./nav-link";

describe("isActivePath", () => {
  it.each([
    ["/", "/", true],
    ["/a-propos", "/", false],
    ["/evenements", "/evenements", true],
    ["/evenements/atelier", "/evenements", true],
    ["/evenements-passes", "/evenements", false],
    ["/", "/evenements", false],
  ])("%s pour le lien %s : %s", (pathname, href, expected) => {
    expect(isActivePath(pathname, href)).toBe(expected);
  });

  it("n'active un lien exact que sur son propre chemin", () => {
    expect(isActivePath("/admin", "/admin", true)).toBe(true);
    expect(isActivePath("/admin/evenements", "/admin", true)).toBe(false);
  });
});

describe("NavLink", () => {
  it("pose aria-current sur le lien de la page active", () => {
    setPathname("/fr/a-propos");
    renderWithProviders(
      <>
        <NavLink href="/">Accueil</NavLink>
        <NavLink href="/a-propos">À propos</NavLink>
      </>,
    );

    expect(screen.getByRole("link", { name: "À propos" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Accueil" })).not.toHaveAttribute("aria-current");
  });
});

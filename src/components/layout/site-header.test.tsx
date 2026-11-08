import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { setPathname } from "@/test/pathname";
import { renderWithProviders } from "@/test/render";
import { SiteHeader } from "./site-header";

function renderHeader() {
  renderWithProviders(<SiteHeader />);
  return within(screen.getByRole("navigation", { name: "Navigation principale" }));
}

describe("SiteHeader", () => {
  it("affiche uniquement les liens de la Phase 1", () => {
    const nav = renderHeader();

    expect(nav.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "/fr",
      "/fr/a-propos",
      "/fr/evenements",
      "/fr/actualites",
    ]);
    expect(nav.queryByRole("link", { name: "Projets" })).not.toBeInTheDocument();
    expect(nav.queryByRole("link", { name: "Ressources" })).not.toBeInTheDocument();
  });

  it("marque la rubrique courante", () => {
    setPathname("/fr/evenements");
    const nav = renderHeader();

    expect(nav.getByRole("link", { name: "Événements" })).toHaveAttribute("aria-current", "page");
  });

  it("propose le logo, le thème, Rejoindre et le menu mobile", () => {
    renderHeader();

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Guinea IA, retour à l'accueil" })).toHaveAttribute(
      "href",
      "/fr",
    );
    expect(screen.getByRole("button", { name: "Changer de thème" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Rejoindre" })).toHaveAttribute(
      "href",
      "/fr/rejoindre",
    );
    expect(screen.getByRole("button", { name: "Ouvrir le menu" })).toBeInTheDocument();
  });
});

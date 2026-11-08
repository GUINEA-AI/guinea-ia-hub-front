import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { SiteFooter } from "./site-footer";

describe("SiteFooter", () => {
  it("affiche les colonnes avec les liens de la Phase 1", () => {
    renderWithProviders(<SiteFooter />);

    const footer = within(screen.getByRole("contentinfo"));
    expect(footer.getAllByRole("heading").map((heading) => heading.textContent)).toEqual([
      "Nous suivre",
      "Découvrir",
      "Participer",
      "Contact",
    ]);
    expect(footer.getByRole("link", { name: "Devenir membre" })).toHaveAttribute(
      "href",
      "/fr/rejoindre",
    );
    expect(footer.getByRole("link", { name: "Nous écrire" })).toHaveAttribute(
      "href",
      "/fr/contact",
    );
    expect(footer.queryByRole("link", { name: "Projets" })).not.toBeInTheDocument();
  });

  it("affiche l'année du copyright depuis la configuration", () => {
    renderWithProviders(<SiteFooter />);

    expect(screen.getByText("© 2026 Guinea IA, Conakry (Guinée)")).toBeVisible();
  });
});

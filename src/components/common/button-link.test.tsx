import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { ButtonLink } from "./button-link";

describe("ButtonLink", () => {
  it("est un lien localisé, primaire par défaut", () => {
    renderWithProviders(<ButtonLink href="/rejoindre">Rejoindre</ButtonLink>);

    const link = screen.getByRole("link", { name: "Rejoindre" });
    expect(link).toHaveAttribute("href", "/fr/rejoindre");
    expect(link).toHaveClass("bg-primary", "h-11");
  });

  it("réduit le padding de la variante ghost, quelle que soit la taille", () => {
    renderWithProviders(
      <ButtonLink href="/evenements" variant="ghost" size="sm">
        Tout voir
      </ButtonLink>,
    );

    const link = screen.getByRole("link", { name: "Tout voir" });
    expect(link).toHaveClass("px-1.5", "h-9");
    expect(link).not.toHaveClass("px-3");
  });
});

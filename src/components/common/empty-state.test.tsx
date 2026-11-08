import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { EmptyState } from "./empty-state";

describe("EmptyState", () => {
  it("affiche le titre, la description et l'action", () => {
    renderWithProviders(
      <EmptyState
        title="Bientôt disponible"
        description="Cette page arrive."
        action={{ href: "/", label: "Retour à l'accueil" }}
      />,
    );

    expect(screen.getByText("Bientôt disponible")).toBeVisible();
    expect(screen.getByText("Cette page arrive.")).toBeVisible();
    expect(screen.getByRole("link", { name: "Retour à l'accueil" })).toHaveAttribute("href", "/fr");
  });

  it("accepte une action qui n'est pas un lien", () => {
    renderWithProviders(
      <EmptyState title="Erreur">
        <button type="button">Réessayer</button>
      </EmptyState>,
    );

    expect(screen.getByRole("button", { name: "Réessayer" })).toBeVisible();
  });

  it("se limite au titre", () => {
    const { container } = renderWithProviders(<EmptyState title="Aucun événement" />);

    expect(container.querySelectorAll("p")).toHaveLength(1);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

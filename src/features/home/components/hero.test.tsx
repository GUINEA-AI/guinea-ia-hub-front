import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { Hero, NETWORK_LINKS } from "./hero";

describe("Hero", () => {
  it("affiche le titre avec sa mise en avant, les CTA et la carte reçue", () => {
    renderWithProviders(
      <Hero>
        <p>carte</p>
      </Hero>,
    );

    const title = screen.getByRole("heading", { level: 1 });
    expect(title).toHaveTextContent("Une IA accessible, utile et responsable pour la Guinée.");
    expect(within(title).getByText("accessible, utile et responsable").tagName).toBe("EM");
    expect(screen.getByRole("link", { name: "Découvrir Guinea IA" })).toHaveAttribute(
      "href",
      "/fr/a-propos",
    );
    expect(screen.getByRole("link", { name: "Voir l'agenda" })).toHaveAttribute(
      "href",
      "/fr/evenements",
    );
    expect(screen.getByText("carte")).toBeVisible();
  });

  it("liste les cinq principes", () => {
    renderWithProviders(<Hero>{null}</Hero>);

    const principles = within(screen.getByRole("list", { name: "Nos principes" }));
    expect(principles.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "Accessible",
      "Utile",
      "Éthique",
      "Responsable",
      "Performance",
    ]);
  });

  it("dessine un réseau décoratif masqué aux lecteurs d'écran", () => {
    const { container } = renderWithProviders(<Hero>{null}</Hero>);

    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelectorAll("svg line")).toHaveLength(NETWORK_LINKS.length);
  });
});

describe("NETWORK_LINKS", () => {
  it("ne relie que des points proches, sans doublon", () => {
    expect(NETWORK_LINKS.length).toBeGreaterThan(0);
    for (const { from, to } of NETWORK_LINKS) {
      expect(Math.hypot(from[0] - to[0], from[1] - to[1])).toBeLessThan(26);
    }
    expect(new Set(NETWORK_LINKS.map((link) => link.id)).size).toBe(NETWORK_LINKS.length);
  });
});

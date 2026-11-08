import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { Hero, NETWORK_LINKS } from "./hero";

describe("Hero", () => {
  it("affiche le titre, les CTA et la carte reçue", () => {
    renderWithProviders(
      <Hero>
        <p>carte</p>
      </Hero>,
    );

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Apprendre l'intelligence artificielle ensemble, en Guinée.",
    );
    expect(screen.getByRole("link", { name: "Qui sommes-nous ?" })).toHaveAttribute(
      "href",
      "/fr/a-propos",
    );
    expect(screen.getByRole("link", { name: "Voir l'agenda" })).toHaveAttribute(
      "href",
      "/fr/evenements",
    );
    expect(screen.getByText("carte")).toBeVisible();
  });

  it("place la carte avant le prochain rendez-vous, pour l'ordre mobile", () => {
    renderWithProviders(
      <Hero>
        <p>carte</p>
      </Hero>,
    );

    const map = screen.getByRole("img", { name: /^Carte de la Guinée/ });
    const nextEvent = screen.getByText("carte");
    expect(map.compareDocumentPosition(nextEvent)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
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

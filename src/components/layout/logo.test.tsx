import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { Logo } from "./logo";

const sources = (container: HTMLElement) =>
  [...container.querySelectorAll("img")].map((img) => [img.getAttribute("src"), img.className]);

describe("Logo", () => {
  it("renvoie vers l'accueil ; son nom accessible reprend le texte du logo", () => {
    const { container } = renderWithProviders(<Logo />);

    const link = screen.getByRole("link", {
      name: "Guinea AI, Communauté guinéenne d'intelligence artificielle (accueil)",
    });
    expect(link).toHaveAttribute("href", "/fr");
    // Une image par thème, décoratives toutes les deux.
    expect(sources(container)).toEqual([
      ["/logo-horizontal.svg", expect.stringContaining("dark:hidden")],
      ["/logo-horizontal-dark.svg", expect.stringContaining("hidden dark:block")],
    ]);
    container.querySelectorAll("img").forEach((img) => expect(img).toHaveAttribute("alt", ""));
  });

  it("n'affiche que la version claire du texte sur fond sombre, et accepte une autre destination", () => {
    const { container } = renderWithProviders(<Logo variant="on-dark" href="/admin" />);

    expect(screen.getByRole("link")).toHaveAttribute("href", "/fr/admin");
    expect(sources(container)).toEqual([["/logo-horizontal-dark.svg", "h-full w-auto"]]);
  });
});

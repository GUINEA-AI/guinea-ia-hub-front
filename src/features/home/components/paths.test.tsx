import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { Paths } from "./paths";

describe("Paths", () => {
  it("propose les trois parcours de la Phase 1", () => {
    renderWithProviders(<Paths />);

    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "Découvrir",
      "Apprendre",
      "Participer",
    ]);
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "/fr/a-propos",
      "/fr/evenements",
      "/fr/rejoindre",
    ]);
  });

  it("ne déplace la carte au survol que si les animations sont permises", () => {
    renderWithProviders(<Paths />);

    expect(screen.getAllByRole("link")[0]).toHaveClass("motion-safe:hover:-translate-y-0.5");
  });
});

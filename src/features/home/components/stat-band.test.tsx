import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { mockStats } from "../mock";
import { KeyFigures, StatBand, StatBandSkeleton } from "./stat-band";

const normalizeSpaces = (text: string | null) => text?.replaceAll(/\s/gu, " ");

describe("StatBand", () => {
  it("affiche chaque chiffre avec son libellé, formaté en français", () => {
    renderWithProviders(
      <StatBand stats={{ members: 1240, events: 18, projects: 12, regions: 8 }} />,
    );

    expect(screen.getByRole("region", { name: "Guinea IA en chiffres" })).toBeInTheDocument();
    const values = screen
      .getAllByRole("definition")
      .map((value) => normalizeSpaces(value.textContent));
    expect(values).toEqual(["1 240", "18", "12", "8"]);
    expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual([
      "membres inscrits",
      "événements organisés",
      "projets accompagnés",
      "régions représentées",
    ]);
  });

  it("charge les chiffres simulés côté serveur", async () => {
    renderWithProviders(await KeyFigures());

    expect(screen.getAllByRole("definition")[1]).toHaveTextContent(String(mockStats.events));
  });

  it("propose un squelette de chargement masqué", () => {
    const { container } = render(<StatBandSkeleton />);

    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelectorAll("[data-slot=skeleton]")).toHaveLength(8);
  });
});

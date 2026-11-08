import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { MAP_HEIGHT, MAP_WIDTH, project } from "../guinea-outline";
import { presences } from "../presence";
import { GuineaMap } from "./guinea-map";

describe("GuineaMap", () => {
  it("décrit la carte et nomme chaque ville où la communauté est présente", () => {
    const { container } = renderWithProviders(
      <GuineaMap
        places={[...presences, { id: "kindia", name: "Kindia", lon: -12.8658, lat: 10.0569 }]}
      />,
    );

    expect(
      screen.getByRole("img", {
        name: "Carte de la Guinée. Guinea IA est présente à Conakry, Kindia.",
      }),
    ).toBeVisible();
    expect([...container.querySelectorAll("text")].map((text) => text.textContent)).toEqual([
      "Conakry",
      "Kindia",
    ]);
  });
});

describe("project", () => {
  it("place chaque ville à l'intérieur du cadre de la carte", () => {
    for (const { lon, lat } of presences) {
      const { x, y } = project(lon, lat);
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(MAP_WIDTH);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(MAP_HEIGHT);
    }
  });

  it("met Conakry à l'ouest de Kankan et plus au sud que Labé", () => {
    const conakry = project(-13.7122, 9.5092);

    expect(conakry.x).toBeLessThan(project(-9.3057, 10.3854).x);
    expect(conakry.y).toBeGreaterThan(project(-12.2833, 11.3182).y);
  });
});

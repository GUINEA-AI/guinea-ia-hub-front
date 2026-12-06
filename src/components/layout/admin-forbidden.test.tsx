import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { AdminForbidden } from "./admin-forbidden";

describe("AdminForbidden", () => {
  it("explique le refus, en titre de page, et ramène au tableau de bord", () => {
    renderWithProviders(<AdminForbidden />);

    expect(screen.getByRole("heading", { level: 1, name: "Accès refusé" })).toBeVisible();
    expect(screen.getByText(/n'a pas accès à cette page/)).toBeVisible();
    expect(screen.getByRole("link", { name: "Retour au tableau de bord" })).toHaveAttribute(
      "href",
      "/fr/admin",
    );
  });
});

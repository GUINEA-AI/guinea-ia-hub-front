import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { EventTabs } from "./event-tabs";

describe("EventTabs", () => {
  it("affiche les deux périodes avec leur nombre d'événements", () => {
    renderWithProviders(<EventTabs active="upcoming" counts={{ upcoming: 4, past: 2 }} />);

    const nav = screen.getByRole("navigation", { name: "Période" });
    expect(nav).toBeVisible();
    expect(screen.getByRole("link", { name: "À venir (4)" })).toHaveAttribute(
      "href",
      "/fr/evenements",
    );
    expect(screen.getByRole("link", { name: "Passés (2)" })).toHaveAttribute(
      "href",
      "/fr/evenements?periode=passes",
    );
  });

  it("signale l'onglet actif", () => {
    renderWithProviders(<EventTabs active="past" counts={{ upcoming: 4, past: 2 }} />);

    expect(screen.getByRole("link", { name: "Passés (2)" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "À venir (4)" })).not.toHaveAttribute("aria-current");
  });
});

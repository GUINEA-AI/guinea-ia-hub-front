import { screen, within } from "@testing-library/react";
import { createTranslator } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/render";
import messages from "../../../messages/fr.json";
import { ComingSoon, comingSoonMetadata } from "./coming-soon";

vi.mock("next-intl/server", () => ({
  getTranslations: async (namespace: "ComingSoon.sections") =>
    createTranslator({ locale: "fr", messages, namespace }),
}));

describe("ComingSoon", () => {
  it("présente la rubrique à venir", () => {
    renderWithProviders(<ComingSoon section="contact" />);

    expect(screen.getByRole("heading", { level: 1, name: "Contact" })).toBeVisible();
    expect(screen.getByText("Bientôt disponible")).toBeVisible();
    expect(screen.getByText(/Cette rubrique est en préparation/)).toBeVisible();
    expect(screen.queryByRole("link", { name: /Voir la rubrique/ })).not.toBeInTheDocument();
  });

  it("présente une fiche de la rubrique et renvoie vers la rubrique", () => {
    renderWithProviders(
      <ComingSoon
        section="events"
        item={{ title: "Atelier prompting", eyebrow: "Atelier", description: "Résumé" }}
      />,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Atelier prompting" })).toBeVisible();
    const trail = within(screen.getByRole("navigation", { name: "Fil d'Ariane" }));
    expect(trail.getByRole("link", { name: "Événements" })).toHaveAttribute(
      "href",
      "/fr/evenements",
    );
    expect(screen.getByRole("link", { name: "Voir la rubrique Événements" })).toBeVisible();
    expect(screen.getByText(/La fiche complète/)).toBeVisible();
  });
});

describe("comingSoonMetadata", () => {
  it("traduit le titre et pointe vers l'URL de la rubrique", async () => {
    const metadata = await comingSoonMetadata("join");

    expect(metadata.title).toBe("Rejoindre Guinea IA");
    expect(metadata.alternates?.canonical).toBe("/fr/rejoindre");
  });
});

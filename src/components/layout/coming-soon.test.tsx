import { screen } from "@testing-library/react";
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
  });
});

describe("comingSoonMetadata", () => {
  it("traduit le titre et pointe vers l'URL de la rubrique", async () => {
    const metadata = await comingSoonMetadata("join");

    expect(metadata.title).toBe("Devenir membre");
    expect(metadata.alternates?.canonical).toBe("/fr/rejoindre");
  });
});

import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { Section, SectionHeader } from "./section";

describe("Section", () => {
  it("nomme la région par son titre et affiche son contenu", () => {
    renderWithProviders(
      <Section eyebrow="Agenda" title="Événements à venir" description="Les trois prochains.">
        <p>contenu</p>
      </Section>,
    );

    const region = screen.getByRole("region", { name: "Événements à venir" });
    expect(region).toHaveTextContent("Agenda");
    expect(region).toHaveTextContent("Les trois prochains.");
    expect(region).toHaveTextContent("contenu");
    expect(region).not.toHaveClass("bg-card");
  });

  it("prend le fond alterné", () => {
    renderWithProviders(
      <Section title="Actualités" alt>
        <p>contenu</p>
      </Section>,
    );

    expect(screen.getByRole("region", { name: "Actualités" })).toHaveClass("bg-card");
  });
});

describe("SectionHeader", () => {
  it("affiche le lien « Tout voir »", () => {
    renderWithProviders(
      <SectionHeader
        title="Événements"
        action={{ href: "/evenements", label: "Tous les événements" }}
      />,
    );

    expect(screen.getByRole("heading", { level: 2, name: "Événements" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Tous les événements" })).toHaveAttribute(
      "href",
      "/fr/evenements",
    );
  });

  it("n'affiche aucun lien sans action", () => {
    renderWithProviders(<SectionHeader title="Valeurs" />);

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { PageHeader } from "./page-header";

describe("PageHeader", () => {
  it("affiche le titre, le surtitre et le chapô", () => {
    renderWithProviders(
      <PageHeader
        title="Qui sommes-nous ?"
        eyebrow="À propos"
        description="La communauté IA de Guinée."
        breadcrumbs={[{ label: "À propos" }]}
      />,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Qui sommes-nous ?" })).toBeVisible();
    expect(screen.getByText("La communauté IA de Guinée.")).toBeVisible();
    expect(screen.getAllByText("À propos")).toHaveLength(2);
  });

  it("commence le fil d'Ariane par l'accueil et marque la page courante", () => {
    renderWithProviders(
      <PageHeader
        title="Atelier"
        breadcrumbs={[
          { label: "Événements", href: "/evenements" },
          { label: "Archives" },
          { label: "Atelier", href: "/evenements/atelier" },
        ]}
      />,
    );

    const trail = within(screen.getByRole("navigation", { name: "Fil d'Ariane" }));
    expect(trail.getByRole("link", { name: "Accueil" })).toHaveAttribute("href", "/fr");
    expect(trail.getByRole("link", { name: "Événements" })).toHaveAttribute(
      "href",
      "/fr/evenements",
    );
    expect(trail.getByText("Archives")).not.toHaveAttribute("aria-current");
    expect(trail.getByText("Atelier")).toHaveAttribute("aria-current", "page");
    expect(trail.queryByRole("link", { name: "Atelier" })).not.toBeInTheDocument();
  });

  it("n'affiche ni surtitre ni chapô s'ils sont absents", () => {
    const { container } = renderWithProviders(
      <PageHeader title="Contact" breadcrumbs={[{ label: "Contact" }]} />,
    );

    expect(container.querySelectorAll("p")).toHaveLength(0);
  });
});

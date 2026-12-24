import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { mockAboutPage } from "../mock";
import type { TeamMember } from "../schema";
import { AboutSections } from "./about-sections";
import { TeamGrid, initials } from "./team-grid";

describe("AboutSections", () => {
  it("affiche chaque section rédigée sous son titre, dans l'ordre", () => {
    renderWithProviders(<AboutSections sections={mockAboutPage.sections} />);

    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual([
      "Qui sommes-nous ?",
      "Notre vision",
      "Notre mission",
      "Nos valeurs",
      "Nos objectifs",
      "Nos activités",
    ]);
    expect(screen.getByText("Accessible")).toBeVisible();
  });

  it("met « Qui sommes-nous » et les valeurs sur toute la largeur", () => {
    renderWithProviders(<AboutSections sections={mockAboutPage.sections} />);

    const section = (name: string) => screen.getByRole("heading", { name }).parentElement;
    expect(section("Qui sommes-nous ?")).toHaveClass("md:col-span-2");
    expect(section("Notre vision")).not.toHaveClass("md:col-span-2");
  });

  it("n'affiche pas les sections encore vides, ni rien si aucune n'est rédigée", () => {
    const [first, second] = mockAboutPage.sections;
    const { rerender } = renderWithProviders(
      <AboutSections sections={[first, { ...second, content: "<p></p>" }]} />,
    );
    expect(screen.getAllByRole("heading")).toHaveLength(1);

    rerender(<AboutSections sections={[{ ...first, content: "" }]} />);
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });
});

const member = (overrides: Partial<TeamMember> = {}): TeamMember => ({
  id: "awa",
  fullName: "Awa Camara",
  positionTitle: "Responsable du pôle Formation",
  team: "Pôle Formation",
  photoUrl: null,
  linkedinUrl: null,
  shortBio: null,
  position: 0,
  ...overrides,
});

describe("TeamGrid", () => {
  it("affiche le nom, la fonction, le pôle et des initiales sans photo", () => {
    renderWithProviders(<TeamGrid members={[member()]} />);

    expect(screen.getByRole("listitem")).toHaveTextContent(
      "ACAwa CamaraResponsable du pôle FormationPôle Formation",
    );
  });

  it("affiche la photo et le lien LinkedIn quand ils existent", () => {
    const { container } = renderWithProviders(
      <TeamGrid
        members={[
          member({
            photoUrl: "http://localhost:8000/media/2026/12/awa-medium.webp",
            linkedinUrl: "https://linkedin.com/in/awa",
            team: null,
          }),
        ]}
      />,
    );

    // La petite taille de l'image envoyée suffit pour la vignette.
    expect(container.querySelector("img")).toHaveAttribute(
      "src",
      "http://localhost:8000/media/2026/12/awa-small.webp",
    );
    expect(screen.getByRole("link", { name: "Awa Camara" })).toHaveAttribute(
      "href",
      "https://linkedin.com/in/awa",
    );
    expect(screen.queryByText("Pôle Formation")).not.toBeInTheDocument();
  });

  it("calcule les initiales", () => {
    expect(initials("awa  camara diallo")).toBe("AC");
    expect(initials("Présidence")).toBe("P");
  });
});

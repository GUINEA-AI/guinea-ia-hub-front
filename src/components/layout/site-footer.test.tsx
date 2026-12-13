import { screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { loadSiteSettings } from "@/core/site/api";
import { mockSiteSettings } from "@/core/site/mock";
import { renderWithProviders } from "@/test/render";
import { FooterIntro, FooterIntroLoader, SiteFooter } from "./site-footer";

// Le chargeur est un composant serveur asynchrone : ici, la section affiche son état de chargement,
// qui reprend les valeurs par défaut.
vi.mock("@/components/common/async-section", () => ({
  AsyncSection: ({ fallback }: { fallback: React.ReactNode }) => fallback,
}));
vi.mock("@/core/site/api", () => ({ loadSiteSettings: vi.fn() }));

describe("SiteFooter", () => {
  it("affiche les colonnes avec les liens de la Phase 1", () => {
    renderWithProviders(<SiteFooter />);

    const footer = within(screen.getByRole("contentinfo"));
    expect(footer.getAllByRole("heading").map((heading) => heading.textContent)).toEqual([
      "Nous suivre",
      "Découvrir",
      "Participer",
      "Contact",
    ]);
    expect(footer.getByRole("link", { name: "Devenir membre" })).toHaveAttribute(
      "href",
      "/fr/rejoindre",
    );
    expect(footer.getByRole("link", { name: "Nous écrire" })).toHaveAttribute(
      "href",
      "/fr/contact",
    );
    expect(footer.queryByRole("link", { name: "Projets" })).not.toBeInTheDocument();
  });

  it("affiche l'année du copyright depuis la configuration", () => {
    renderWithProviders(<SiteFooter />);

    expect(screen.getByText("© 2026 Guinea AI, Conakry (Guinée)")).toBeVisible();
  });
});

describe("FooterIntro", () => {
  const settings = {
    ...mockSiteSettings,
    shortPresentation: "La communauté IA de Guinée.",
    contactEmail: "bonjour@guinea-ia.org",
    contactPhone: "+224 620 12 34 56",
    address: "Kaloum, Conakry",
    socialLinks: { youtube: "https://youtube.com/@guinea-ia" },
  };

  it("affiche la présentation, les réseaux et les coordonnées du back-office", () => {
    renderWithProviders(<FooterIntro settings={settings} />);

    expect(screen.getByText("La communauté IA de Guinée.")).toBeVisible();
    expect(screen.getByRole("link", { name: "YouTube (nouvel onglet)" })).toHaveAttribute(
      "href",
      "https://youtube.com/@guinea-ia",
    );
    const details = within(screen.getByRole("list", { name: "Coordonnées" }));
    expect(details.getByRole("link", { name: "bonjour@guinea-ia.org" })).toHaveAttribute(
      "href",
      "mailto:bonjour@guinea-ia.org",
    );
    expect(details.getByRole("link", { name: "+224 620 12 34 56" })).toHaveAttribute(
      "href",
      "tel:+224620123456",
    );
    expect(details.getByText("Kaloum, Conakry")).toBeVisible();
  });

  it("reprend le texte du site quand la présentation est vide, sans téléphone ni adresse", () => {
    renderWithProviders(
      <FooterIntro
        settings={{ ...settings, shortPresentation: " ", contactPhone: null, address: null }}
      />,
    );

    expect(screen.getByText(/Nous apprenons l'IA ensemble/)).toBeVisible();
    expect(
      within(screen.getByRole("list", { name: "Coordonnées" })).getAllByRole("listitem"),
    ).toHaveLength(1);
  });

  it("charge les paramètres du site", async () => {
    vi.mocked(loadSiteSettings).mockResolvedValue(settings);

    renderWithProviders(await FooterIntroLoader());

    expect(screen.getByText("La communauté IA de Guinée.")).toBeVisible();
  });
});

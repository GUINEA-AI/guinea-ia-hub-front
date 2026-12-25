import { describe, expect, it } from "vitest";
import { pageMetadata } from "./metadata";

describe("pageMetadata", () => {
  it("pose le titre, la description et l'URL canonique en /fr", () => {
    expect(
      pageMetadata({ title: "À propos", description: "Qui sommes-nous ?", href: "/a-propos" }),
    ).toEqual({
      title: "À propos",
      description: "Qui sommes-nous ?",
      alternates: { canonical: "/fr/a-propos" },
      openGraph: {
        title: "À propos",
        description: "Qui sommes-nous ?",
        url: "/fr/a-propos",
        siteName: "Guinea AI",
        locale: "fr_FR",
        type: "website",
      },
    });
  });

  it("garde le titre par défaut pour l'accueil", () => {
    const metadata = pageMetadata({ description: "Accueil", href: "/" });

    expect(metadata).not.toHaveProperty("title");
    expect(metadata.alternates?.canonical).toBe("/fr");
    expect(metadata.openGraph?.title).toBe("Guinea AI");
  });

  it("partage la grande taille de la couverture", () => {
    const metadata = pageMetadata({
      title: "Hackathon",
      href: "/actualites/hackathon",
      image: "http://localhost:8000/media/2026/12/a1b2-medium.webp",
    });

    expect(metadata.openGraph?.images).toEqual([
      "http://localhost:8000/media/2026/12/a1b2-large.webp",
    ]);
    expect(pageMetadata({ href: "/", image: null }).openGraph).not.toHaveProperty("images");
  });
});

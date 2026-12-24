import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeNews, makeNewsCategory } from "@/test/factories";
import { renderWithProviders } from "@/test/render";
import { NewsArticleSkeleton, NewsArticleView } from "./news-article";

describe("NewsArticleView", () => {
  it("affiche l'article, son auteur, sa date et d'autres actualités", () => {
    renderWithProviders(
      <NewsArticleView
        news={makeNews({
          title: "Des ateliers sur les campus",
          excerpt: "Des conventions signées.",
          category: makeNewsCategory({ name: "Partenariats" }),
          authorName: "Bureau de Guinea AI",
          publishedAt: "2026-09-03T09:00:00Z",
          content: "<p>Premier paragraphe.</p><h2>Suite</h2>",
          related: [makeNews({ title: "Hackathon" })],
        })}
      />,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Des ateliers sur les campus" }),
    ).toBeVisible();
    const trail = within(screen.getByRole("navigation", { name: "Fil d'Ariane" }));
    expect(trail.getByRole("link", { name: "Actualités" })).toHaveAttribute(
      "href",
      "/fr/actualites",
    );
    expect(screen.getByText("Partenariats")).toBeVisible();
    expect(screen.getByText("Publié le 3 septembre 2026")).toHaveAttribute(
      "datetime",
      "2026-09-03T09:00:00Z",
    );
    expect(screen.getByText("Par Bureau de Guinea AI")).toBeVisible();
    expect(screen.getByText("Premier paragraphe.")).toBeVisible();
    expect(screen.getByRole("heading", { level: 2, name: "À lire aussi" })).toBeVisible();
    expect(screen.getByRole("heading", { level: 3, name: "Hackathon" })).toBeVisible();
  });

  it("se passe de la date et des autres actualités absentes", () => {
    renderWithProviders(<NewsArticleView news={makeNews({ publishedAt: null, excerpt: null })} />);

    expect(screen.queryByText(/Publié le/)).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "À lire aussi" })).not.toBeInTheDocument();
  });
});

describe("NewsArticleSkeleton", () => {
  it("s'affiche pendant le chargement", () => {
    const { container } = renderWithProviders(<NewsArticleSkeleton />);
    expect(container.firstChild).toBeInTheDocument();
  });
});

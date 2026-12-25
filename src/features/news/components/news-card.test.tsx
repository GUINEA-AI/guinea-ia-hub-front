import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeNews, makeNewsCategory } from "@/test/factories";
import { renderWithProviders } from "@/test/render";
import { NewsCard } from "./news-card";

describe("NewsCard", () => {
  it("affiche la couverture, la catégorie, la date, le titre et l'extrait", () => {
    const { container } = renderWithProviders(
      <NewsCard
        news={makeNews({
          slug: "bilan-lancement",
          title: "Retour sur le lancement",
          excerpt: "Plus de 300 participants.",
          category: makeNewsCategory(),
          publishedAt: "2026-06-16T09:00:00Z",
        })}
      />,
    );

    expect(screen.getByRole("link")).toHaveAttribute("href", "/fr/actualites/bilan-lancement");
    expect(
      screen.getByRole("heading", { level: 3, name: "Retour sur le lancement" }),
    ).toBeVisible();
    expect(screen.getByText("16 juin 2026")).toHaveAttribute("datetime", "2026-06-16T09:00:00Z");
    expect(screen.getByText("Plus de 300 participants.")).toBeVisible();
    expect(screen.getByText("Activités")).toBeVisible();
    expect(container.querySelector("linearGradient")).toBeInTheDocument();
  });

  it("se passe de date et d'extrait absents", () => {
    renderWithProviders(<NewsCard news={makeNews({ excerpt: null, publishedAt: null })} />);
    expect(screen.queryByRole("time")).not.toBeInTheDocument();
    expect(screen.queryByText("Extrait")).not.toBeInTheDocument();
  });

  it("donne la même couverture à la même actualité", () => {
    const news = makeNews();
    const { container: first } = renderWithProviders(<NewsCard news={news} />);
    const { container: second } = renderWithProviders(<NewsCard news={news} />);

    const stopColor = (root: HTMLElement) => root.querySelector("stop")?.getAttribute("stop-color");
    expect(stopColor(first)).toBe(stopColor(second));
  });
});

import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeNews, makeNewsCategory } from "@/test/factories";
import { renderWithProviders } from "@/test/render";
import { getNews, getNewsCategories } from "../api";
import { NEWS_PAGE_SIZE, NewsBrowser, NewsBrowserSkeleton } from "./news-browser";

vi.mock("../api", () => ({ getNews: vi.fn(), getNewsCategories: vi.fn() }));
const notFound = vi.hoisted(() =>
  vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
);
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  notFound,
}));

const browse = (searchParams: Record<string, string> = {}) =>
  NewsBrowser({ searchParams: Promise.resolve(searchParams) });

function mockPage(total: number, titles: string[] = []) {
  vi.mocked(getNews).mockResolvedValue({
    items: titles.map((title) => makeNews({ title })),
    page: 1,
    pageSize: NEWS_PAGE_SIZE,
    total,
  });
}

describe("NewsBrowser", () => {
  beforeEach(() => {
    vi.mocked(getNewsCategories).mockResolvedValue([
      makeNewsCategory(),
      makeNewsCategory({ id: 3, name: "Partenariats", slug: "partenariats" }),
    ]);
  });

  it("affiche la première page de toutes les catégories", async () => {
    mockPage(2, ["Lancement", "Hackathon"]);

    renderWithProviders(await browse());

    expect(getNews).toHaveBeenCalledWith({
      category: undefined,
      page: 1,
      pageSize: NEWS_PAGE_SIZE,
    });
    expect(screen.getByRole("link", { name: "Toutes" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Partenariats" })).toHaveAttribute(
      "href",
      "/fr/actualites?categorie=partenariats",
    );
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "Lancement",
      "Hackathon",
    ]);
    expect(screen.queryByRole("navigation", { name: "Pagination" })).not.toBeInTheDocument();
  });

  it("pagine une catégorie en la gardant dans les liens", async () => {
    mockPage(20, ["Convention"]);

    renderWithProviders(await browse({ categorie: "partenariats", page: "2" }));

    expect(getNews).toHaveBeenCalledWith({
      category: "partenariats",
      page: 2,
      pageSize: NEWS_PAGE_SIZE,
    });
    expect(screen.getByRole("link", { name: "Partenariats" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Page suivante" })).toHaveAttribute(
      "href",
      "/fr/actualites?categorie=partenariats&page=3",
    );
  });

  it("affiche l'état vide, et une 404 au-delà de la dernière page", async () => {
    mockPage(0);
    renderWithProviders(await browse());
    expect(screen.getByText("Aucune actualité pour le moment.")).toBeVisible();

    await expect(browse({ page: "3" })).rejects.toThrow("NEXT_NOT_FOUND");
  });
});

describe("NewsBrowserSkeleton", () => {
  it("annonce le chargement", () => {
    renderWithProviders(<NewsBrowserSkeleton />);
    expect(screen.getByRole("status")).toHaveTextContent("Chargement…");
  });
});

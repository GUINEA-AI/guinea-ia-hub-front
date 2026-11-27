import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeEvent } from "@/test/factories";
import { renderWithProviders } from "@/test/render";
import { getEventCounts, getEvents } from "../api";
import { EVENTS_PAGE_SIZE, EventsBrowser, EventsBrowserSkeleton } from "./events-browser";

vi.mock("../api", () => ({ getEvents: vi.fn(), getEventCounts: vi.fn() }));

const browse = (searchParams: Record<string, string> = {}) =>
  EventsBrowser({ searchParams: Promise.resolve(searchParams) });

function mockPage(total: number, titles: string[] = []) {
  vi.mocked(getEvents).mockResolvedValue({
    items: titles.map((title) => makeEvent({ title })),
    page: 1,
    pageSize: EVENTS_PAGE_SIZE,
    total,
  });
}

describe("EventsBrowser", () => {
  beforeEach(() => {
    vi.mocked(getEventCounts).mockResolvedValue({ upcoming: 2, past: 25 });
  });

  it("affiche par défaut la première page des événements à venir", async () => {
    mockPage(2, ["Atelier", "Webinaire"]);

    renderWithProviders(await browse());

    expect(getEvents).toHaveBeenCalledWith("upcoming", { page: 1, pageSize: EVENTS_PAGE_SIZE });
    expect(screen.getByRole("link", { name: "À venir (2)" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "Atelier",
      "Webinaire",
    ]);
    expect(screen.queryByRole("navigation", { name: "Pagination" })).not.toBeInTheDocument();
  });

  it("pagine les événements passés en gardant la période dans les liens", async () => {
    mockPage(25, ["Conférence"]);

    renderWithProviders(await browse({ periode: "passes", page: "2" }));

    expect(getEvents).toHaveBeenCalledWith("past", { page: 2, pageSize: EVENTS_PAGE_SIZE });
    expect(screen.getByRole("heading", { level: 3, name: "Conférence" })).toBeVisible();
    expect(screen.getByText("Page 2 sur 3")).toBeVisible();
    expect(screen.getByRole("link", { name: "Page suivante" })).toHaveAttribute(
      "href",
      "/fr/evenements?periode=passes&page=3",
    );
  });

  it("affiche l'état vide sur la première page d'une période sans événement", async () => {
    mockPage(0);

    renderWithProviders(await browse());

    expect(screen.getByText("Aucun événement à venir pour le moment.")).toBeVisible();
  });

  it("répond 404 au-delà de la dernière page", async () => {
    mockPage(2);

    await expect(browse({ page: "2" })).rejects.toThrow();
  });
});

describe("EventsBrowserSkeleton", () => {
  it("annonce le chargement, avec les onglets et trois cartes masqués", () => {
    const { container } = renderWithProviders(<EventsBrowserSkeleton />);

    expect(screen.getByRole("status")).toHaveTextContent("Chargement…");
    const skeletons = [...container.querySelectorAll("[data-slot=skeleton]")];
    expect(skeletons).toHaveLength(4);
    expect(skeletons.every((skeleton) => skeleton.closest("[aria-hidden=true]"))).toBe(true);
  });
});

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { makeNews } from "@/test/factories";
import { renderWithProviders } from "@/test/render";
import { getLatestNews } from "../api";
import { LatestNews, NewsGrid, NewsGridSkeleton } from "./latest-news";

vi.mock("../api", () => ({ getLatestNews: vi.fn() }));

describe("NewsGrid", () => {
  it("signale l'absence d'actualité", () => {
    renderWithProviders(<NewsGrid news={[]} />);

    expect(screen.getByText("Aucune actualité pour le moment.")).toBeVisible();
  });
});

describe("LatestNews", () => {
  it("affiche une carte par actualité chargée", async () => {
    vi.mocked(getLatestNews).mockResolvedValue([makeNews(), makeNews(), makeNews()]);

    renderWithProviders(await LatestNews({ limit: 3 }));

    expect(vi.mocked(getLatestNews).mock.calls[0][0]).toEqual({ limit: 3 });
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });
});

describe("NewsGridSkeleton", () => {
  it("réserve la place des cartes, masquée aux lecteurs d'écran", () => {
    const { container } = render(<NewsGridSkeleton count={3} />);

    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelectorAll("[data-slot=skeleton]")).toHaveLength(3);
  });
});

import { screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { makeEvent } from "@/test/factories";
import { renderWithProviders } from "@/test/render";
import { getRelatedEvents } from "../api";
import { RelatedEvents } from "./related-events";

vi.mock("../api", () => ({ getRelatedEvents: vi.fn() }));

describe("RelatedEvents", () => {
  it("propose jusqu'à trois autres événements à venir", async () => {
    vi.mocked(getRelatedEvents).mockResolvedValue([
      makeEvent({ title: "Webinaire" }),
      makeEvent({ title: "Meetup" }),
    ]);

    renderWithProviders(await RelatedEvents({ slug: "atelier" }));

    expect(getRelatedEvents).toHaveBeenCalledWith("atelier", 3);
    const section = within(screen.getByRole("region", { name: "Prochains rendez-vous" }));
    expect(section.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "Webinaire",
      "Meetup",
    ]);
    expect(section.getByRole("link", { name: "Tous les événements" })).toHaveAttribute(
      "href",
      "/fr/evenements",
    );
  });

  it("n'affiche rien sans autre événement", async () => {
    vi.mocked(getRelatedEvents).mockResolvedValue([]);

    renderWithProviders(await RelatedEvents({ slug: "atelier" }));

    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });
});

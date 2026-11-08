import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { makeEvent } from "@/test/factories";
import { renderWithProviders } from "@/test/render";
import { getUpcomingEvents } from "../api";
import { EventList, EventListSkeleton, UpcomingEvents } from "./upcoming-events";

vi.mock("../api", () => ({ getUpcomingEvents: vi.fn() }));

describe("EventList", () => {
  it("affiche un état vide sans événement", () => {
    renderWithProviders(<EventList events={[]} />);

    expect(screen.getByText("Aucun événement à venir pour le moment.")).toBeVisible();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });
});

describe("UpcomingEvents", () => {
  it("charge le nombre d'événements demandé et les affiche dans l'ordre", async () => {
    vi.mocked(getUpcomingEvents).mockResolvedValue([
      makeEvent({ title: "Atelier" }),
      makeEvent({ title: "Webinaire" }),
    ]);

    renderWithProviders(await UpcomingEvents({ limit: 3 }));

    expect(getUpcomingEvents).toHaveBeenCalledWith({ limit: 3 });
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "Atelier",
      "Webinaire",
    ]);
  });

  it("alterne le côté du visuel d'une carte à l'autre", async () => {
    vi.mocked(getUpcomingEvents).mockResolvedValue([makeEvent(), makeEvent(), makeEvent()]);

    renderWithProviders(await UpcomingEvents({ limit: 3 }));

    const covers = screen.getAllByRole("link").map((link) => link.firstElementChild);
    expect(covers.map((cover) => cover?.classList.contains("sm:order-last"))).toEqual([
      false,
      true,
      false,
    ]);
  });
});

describe("EventListSkeleton", () => {
  it("affiche autant de lignes que demandé", () => {
    const { container } = render(<EventListSkeleton count={2} />);

    expect(container.querySelectorAll("[data-slot=skeleton]")).toHaveLength(2);
  });
});

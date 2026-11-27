import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeEvent } from "@/test/factories";
import { renderWithProviders } from "@/test/render";
import { EventCard } from "./event-card";

describe("EventCard", () => {
  it("affiche le visuel, la date, l'horaire, le résumé, le lieu et le format", () => {
    const { container } = renderWithProviders(
      <EventCard
        event={makeEvent({
          slug: "atelier-prompting",
          title: "Atelier prompting",
          summary: "Formuler des demandes efficaces.",
          category: "Atelier",
          startsAt: "2026-12-05T09:30:00Z",
          endsAt: "2026-12-05T13:00:00Z",
          format: "online",
          location: "En ligne",
        })}
      />,
    );

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/fr/evenements/atelier-prompting");
    expect(container.querySelector("svg[aria-hidden]")).toBeInTheDocument();
    expect(screen.getByText("Atelier", { selector: "[data-slot=badge]" })).toBeVisible();
    expect(screen.getByRole("heading", { level: 3, name: "Atelier prompting" })).toBeVisible();
    expect(screen.getByText("5 décembre 2026")).toHaveAttribute("datetime", "2026-12-05T09:30:00Z");
    expect(link).toHaveTextContent("de 09h30 à 13h00");
    expect(screen.getByText("Formuler des demandes efficaces.")).toBeVisible();
    expect(screen.getByText("En ligne", { selector: "[data-slot=badge]" })).toBeVisible();
  });

  it("place le visuel à droite quand la carte est inversée", () => {
    renderWithProviders(<EventCard event={makeEvent()} reversed />);

    const [cover] = screen.getByRole("link").children;
    expect(cover).toHaveClass("sm:order-last");
  });

  it("donne toujours la même couverture à un même événement", () => {
    const cover = () =>
      renderWithProviders(<EventCard event={makeEvent({ slug: "hackathon-agri" })} />)
        .container.querySelector("stop")
        ?.getAttribute("stop-color");

    expect(cover()).toBe(cover());
  });
});

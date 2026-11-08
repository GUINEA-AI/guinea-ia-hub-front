import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeEvent } from "@/test/factories";
import { renderWithProviders } from "@/test/render";
import { EventRow } from "./event-row";

describe("EventRow", () => {
  it("affiche la date en français, le format, l'horaire et le lieu", () => {
    renderWithProviders(
      <EventRow
        event={makeEvent({
          slug: "atelier-prompting",
          title: "Atelier prompting",
          startsAt: "2026-12-05T09:30:00Z",
          endsAt: "2026-12-05T13:00:00Z",
          format: "online",
          location: "En ligne",
        })}
      />,
    );

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/fr/evenements/atelier-prompting");
    expect(screen.getByRole("heading", { level: 3, name: "Atelier prompting" })).toBeVisible();
    expect(screen.getByText("5 décembre 2026")).toHaveClass("sr-only");
    expect(link).toHaveTextContent("déc. 26");
    expect(screen.getByText("En ligne", { selector: "[data-slot=badge]" })).toBeVisible();
    expect(link).toHaveTextContent("de 09h30 à 13h00");
  });

  it("propose de s'inscrire à un événement à venir", () => {
    renderWithProviders(<EventRow event={makeEvent()} />);

    expect(screen.getByText("S'inscrire")).toHaveClass("bg-primary");
  });

  it("propose le compte rendu d'un événement passé", () => {
    renderWithProviders(<EventRow event={makeEvent()} isPast />);

    expect(screen.getByText("Voir le compte rendu")).toHaveClass("bg-card");
    expect(screen.queryByText("S'inscrire")).not.toBeInTheDocument();
  });

  it("résume un événement sur plusieurs jours", () => {
    renderWithProviders(
      <EventRow
        event={makeEvent({ startsAt: "2027-01-23T08:00:00Z", endsAt: "2027-01-24T18:00:00Z" })}
      />,
    );

    expect(screen.getByRole("link")).toHaveTextContent("2 jours, dès 08h00");
  });
});

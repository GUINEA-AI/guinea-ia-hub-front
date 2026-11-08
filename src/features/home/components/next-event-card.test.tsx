import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { NextEventCard, NextEventCardSkeleton, type NextEvent } from "./next-event-card";

const hackathon: NextEvent = {
  slug: "hackathon-agri",
  title: "Hackathon IA et agriculture",
  startsAt: "2027-01-23T08:00:00Z",
  endsAt: "2027-01-24T18:00:00Z",
  location: "Conakry, Dixinn",
  format: "onsite",
};

function detail(term: string) {
  return screen.getByText(term).nextElementSibling?.textContent;
}

describe("NextEventCard", () => {
  it("présente le prochain événement et propose de s'inscrire", () => {
    renderWithProviders(<NextEventCard event={hackathon} />);

    expect(screen.getByRole("heading", { name: "Hackathon IA et agriculture" })).toBeVisible();
    expect(detail("Date")).toBe("23 janvier 2027");
    expect(detail("Horaire")).toBe("2 jours · 08h00");
    expect(detail("Lieu")).toBe("Conakry, Dixinn");
    expect(detail("Format")).toBe("Présentiel");
    expect(screen.getByRole("link", { name: "S'inscrire" })).toHaveAttribute(
      "href",
      "/fr/evenements/hackathon-agri",
    );
  });

  it("renvoie vers l'agenda quand rien n'est programmé", () => {
    renderWithProviders(<NextEventCard />);

    expect(screen.getByText("Aucun rendez-vous n'est programmé pour le moment.")).toBeVisible();
    expect(screen.queryByRole("link", { name: "S'inscrire" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Tout l'agenda" })).toHaveAttribute(
      "href",
      "/fr/evenements",
    );
  });
});

describe("NextEventCardSkeleton", () => {
  it("est masqué aux lecteurs d'écran", () => {
    const { container } = render(<NextEventCardSkeleton />);

    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });
});

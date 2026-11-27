import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { NextEventLink, NextEventLinkSkeleton, type NextEvent } from "./next-event-link";

const hackathon: NextEvent = {
  slug: "hackathon-agri",
  title: "Hackathon IA et agriculture",
  startsAt: "2027-01-23T08:00:00Z",
  location: "Conakry, Dixinn",
};

describe("NextEventLink", () => {
  it("mène à la fiche du prochain événement, avec sa date et son lieu", () => {
    renderWithProviders(<NextEventLink event={hackathon} />);

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/fr/evenements/hackathon-agri");
    expect(link).toHaveTextContent("Prochain rendez-vous");
    expect(link).toHaveTextContent("Hackathon IA et agriculture");
    expect(link).toHaveTextContent("23 janvier 2027, Conakry, Dixinn");
    expect(screen.getByText("23 janvier 2027")).toHaveAttribute("datetime", "2027-01-23T08:00:00Z");
  });

  it("n'affiche rien quand rien n'est programmé", () => {
    renderWithProviders(<NextEventLink />);

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

describe("NextEventLinkSkeleton", () => {
  it("est masqué aux lecteurs d'écran", () => {
    const { container } = render(<NextEventLinkSkeleton />);

    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });
});

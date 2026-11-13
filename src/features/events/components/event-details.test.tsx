import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeEvent } from "@/test/factories";
import { renderWithProviders } from "@/test/render";
import type { EventDetails } from "../api";
import { EventDetailsSkeleton, EventDetailsView } from "./event-details";

const makeDetails = (overrides: Partial<EventDetails> = {}): EventDetails => ({
  ...makeEvent({
    slug: "hackathon-agri",
    title: "Hackathon IA et agriculture",
    category: "Hackathon",
    description: "Deux jours de travail.\n\nUn jury départage les prototypes.",
    startsAt: "2027-01-23T08:00:00Z",
    endsAt: "2027-01-24T18:00:00Z",
    location: "Conakry, Dixinn",
    format: "hybrid",
    speakers: ["Mentors data", "Experts agricoles"],
    organizer: "Guinea AI et partenaires",
  }),
  isPast: false,
  ...overrides,
});

describe("EventDetailsView", () => {
  it("situe la fiche dans l'agenda", () => {
    renderWithProviders(<EventDetailsView event={makeDetails()} />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Hackathon IA et agriculture" }),
    ).toBeVisible();
    const trail = within(screen.getByRole("navigation", { name: "Fil d'Ariane" }));
    expect(trail.getByRole("link", { name: "Événements" })).toHaveAttribute(
      "href",
      "/fr/evenements",
    );
    expect(screen.getByText("Hackathon", { selector: "p" })).toBeVisible();
  });

  it("donne les informations pratiques", () => {
    renderWithProviders(<EventDetailsView event={makeDetails()} />);

    const panel = within(screen.getByRole("region", { name: "En pratique" }));
    const values = panel.getAllByRole("definition").map((value) => value.textContent);
    expect(values).toEqual([
      "23–24 janvier 2027",
      "2 jours, dès 08h00",
      "Conakry, Dixinn",
      "Hybride",
    ]);
    expect(panel.getByText("23–24 janvier 2027")).toHaveAttribute(
      "datetime",
      "2027-01-23T08:00:00Z",
    );
  });

  it("place l'inscription dans l'encart, selon l'état de l'événement", () => {
    const { rerender } = renderWithProviders(
      <EventDetailsView
        event={makeDetails({ registrationUrl: "https://example.com/inscription" })}
      />,
    );
    const panel = () => within(screen.getByRole("region", { name: "En pratique" }));
    expect(panel().getByRole("link", { name: /S'inscrire/ })).toBeVisible();

    rerender(<EventDetailsView event={makeDetails({ isPast: true })} />);
    expect(panel().getByText("Cet événement a déjà eu lieu.")).toBeVisible();
  });

  it("présente l'événement, ses intervenants et son organisateur", () => {
    renderWithProviders(<EventDetailsView event={makeDetails()} />);

    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual([
      "En pratique",
      "Présentation",
      "Intervenants",
      "Organisateur",
    ]);
    expect(screen.getByText("Un jury départage les prototypes.")).toBeVisible();
    expect(screen.getByText("Mentors data")).toBeVisible();
    expect(screen.getByText("Guinea AI et partenaires")).toBeVisible();
  });

  it("masque la section Intervenants quand la liste est vide", () => {
    renderWithProviders(<EventDetailsView event={makeDetails({ speakers: [] })} />);

    expect(screen.queryByRole("heading", { name: "Intervenants" })).not.toBeInTheDocument();
  });

  it("place les informations pratiques avant la présentation, pour le mobile", () => {
    renderWithProviders(<EventDetailsView event={makeDetails()} />);

    const panel = screen.getByRole("region", { name: "En pratique" });
    const presentation = screen.getByRole("heading", { name: "Présentation" });
    expect(panel.compareDocumentPosition(presentation)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });
});

describe("EventDetailsSkeleton", () => {
  it("annonce le chargement avec la forme de la fiche", () => {
    const { container } = renderWithProviders(<EventDetailsSkeleton />);

    expect(screen.getByRole("status")).toHaveTextContent("Chargement…");
    expect(container.querySelectorAll("[aria-hidden=true] [data-slot=skeleton]")).toHaveLength(6);
  });
});

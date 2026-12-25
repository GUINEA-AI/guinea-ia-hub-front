import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeEvent } from "@/test/factories";
import { renderWithProviders } from "@/test/render";
import type { Event } from "../schema";
import { EventDetailsSkeleton, EventDetailsView, speakerLabel } from "./event-details";

const makeDetails = (overrides: Partial<Event> = {}): Event =>
  makeEvent({
    slug: "hackathon-agri",
    title: "Hackathon IA et agriculture",
    category: "Hackathon",
    description: "<p>Deux jours de travail.</p><p>Un jury départage les prototypes.</p>",
    startsAt: "2027-01-23T08:00:00Z",
    endsAt: "2027-01-24T18:00:00Z",
    location: "Conakry, Dixinn",
    format: "hybrid",
    speakers: [
      { name: "Mentors data", role: null },
      { name: "Awa Camara", role: "Guinea IA" },
    ],
    organizer: "Guinea AI et partenaires",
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
        event={makeDetails({
          canRegister: true,
          registrationMode: "external",
          registrationUrl: "https://example.com/inscription",
        })}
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
    expect(screen.getByText("Awa Camara, Guinea IA")).toBeVisible();
    expect(screen.getByText("Guinea AI et partenaires")).toBeVisible();
  });

  it("masque les sections et lignes dont l'API n'a pas la donnée", () => {
    renderWithProviders(
      <EventDetailsView
        event={makeDetails({ speakers: [], description: null, location: null, endsAt: null })}
      />,
    );

    expect(screen.queryByRole("heading", { name: "Intervenants" })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Présentation" })).not.toBeInTheDocument();
    const panel = within(screen.getByRole("region", { name: "En pratique" }));
    expect(panel.getAllByRole("definition").map((value) => value.textContent)).toEqual([
      "23 janvier 2027",
      "à 08h00",
      "Hybride",
    ]);
  });

  it("place les informations pratiques avant la présentation, pour le mobile", () => {
    renderWithProviders(<EventDetailsView event={makeDetails()} />);

    const panel = screen.getByRole("region", { name: "En pratique" });
    const presentation = screen.getByRole("heading", { name: "Présentation" });
    expect(panel.compareDocumentPosition(presentation)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });
});

describe("speakerLabel", () => {
  it("ajoute la fonction quand elle est connue", () => {
    expect(speakerLabel({ name: "Awa Camara", role: "Guinea IA" })).toBe("Awa Camara, Guinea IA");
    expect(speakerLabel({ name: "Awa Camara", role: null })).toBe("Awa Camara");
  });
});

describe("EventDetailsSkeleton", () => {
  it("annonce le chargement avec la forme de la fiche", () => {
    const { container } = renderWithProviders(<EventDetailsSkeleton />);

    expect(screen.getByRole("status")).toHaveTextContent("Chargement…");
    expect(container.querySelectorAll("[aria-hidden=true] [data-slot=skeleton]")).toHaveLength(6);
  });

  it("ajoute le formulaire d'inscription en mode « Formulaire interne »", () => {
    renderWithProviders(
      <EventDetailsView
        event={makeDetails({ registrationMode: "internal", canRegister: true, remainingPlaces: 5 })}
      />,
    );
    expect(screen.getByRole("button", { name: "Confirmer mon inscription" })).toBeInTheDocument();
    expect(screen.getByText("5 places restantes")).toBeInTheDocument();
  });
});

import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeEventAdminPayload } from "@/test/factories";
import { renderWithProviders } from "@/test/render";
import { registrationSchema, type Registration } from "../../registration/schema";
import { eventAdminSchema } from "../schema";
import { EventRegistrations } from "./event-registrations";

const event = (capacity: number | null) =>
  eventAdminSchema.parse(
    makeEventAdminPayload({
      id: "evt-1",
      title: "Hackathon",
      capacity,
      registrationMode: "Formulaire interne",
    }),
  );
const registration = (index: number): Registration =>
  registrationSchema.parse({
    id: `ins-${index}`,
    eventId: "evt-1",
    fullName: `Participant ${index}`,
    email: `p${index}@example.org`,
    phone: index === 1 ? "+224 620 12 34 56" : null,
    createdAt: "2026-12-24T13:16:00Z",
  });

function renderPage(
  items: Registration[],
  total: number,
  canExport = true,
  capacity: number | null = 120,
) {
  renderWithProviders(
    <EventRegistrations
      event={event(capacity)}
      registrations={{ items, total, page: 1, pageSize: 20 }}
      page={1}
      canExport={canExport}
    />,
  );
}

describe("EventRegistrations", () => {
  it("liste les inscrits, avec le nombre de places et l'export", () => {
    renderPage([registration(1), registration(2)], 25);

    expect(
      screen.getByRole("heading", { level: 1, name: "Inscrits : Hackathon" }),
    ).toBeInTheDocument();
    expect(screen.getByText("25 inscrits sur 120 places.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Retour à l'événement" })).toHaveAttribute(
      "href",
      "/fr/admin/evenements/evt-1",
    );
    expect(screen.getByRole("link", { name: "Exporter en CSV" })).toHaveAttribute(
      "href",
      "/fr/admin/evenements/evt-1/inscrits/export",
    );
    const table = within(screen.getByRole("table", { name: "Inscrits, page 1" }));
    expect(table.getByText("Participant 1")).toBeInTheDocument();
    expect(table.getByText("+224 620 12 34 56")).toBeInTheDocument();
    expect(table.getAllByText("24 décembre 2026 à 13h16")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Page suivante" })).toHaveAttribute(
      "href",
      "/fr/admin/evenements/evt-1/inscrits?page=2",
    );
  });

  it("annonce l'absence d'inscrits, sans export", () => {
    renderPage([], 0, true, null);

    expect(screen.getByText("Aucun inscrit, sans limite de places.")).toBeInTheDocument();
    expect(screen.getByText("Aucun inscrit pour le moment.")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Exporter en CSV" })).not.toBeInTheDocument();
  });

  it("réserve l'export à personal-data:export", () => {
    renderPage([registration(1)], 1, false);
    expect(screen.queryByRole("link", { name: "Exporter en CSV" })).not.toBeInTheDocument();
  });
});

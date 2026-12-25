import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeEventAdminPayload } from "@/test/factories";
import { renderWithProviders } from "@/test/render";
import { changeEventStatusAction, updateEventAction } from "../actions";
import { eventAdminSchema, type EventAdminPayload } from "../schema";
import { EventEditor } from "./event-editor";

vi.mock("../actions", () => ({
  changeEventStatusAction: vi.fn(),
  createEventAction: vi.fn(),
  deleteEventAction: vi.fn(),
  updateEventAction: vi.fn(),
}));

const changeMock = vi.mocked(changeEventStatusAction);
const updateMock = vi.mocked(updateEventAction);

const makeAdminEvent = (overrides: Partial<EventAdminPayload> = {}) =>
  eventAdminSchema.parse(makeEventAdminPayload({ title: "Atelier vision", ...overrides }));

describe("EventEditor", () => {
  beforeEach(() => {
    changeMock.mockReset();
    updateMock.mockReset();
  });

  it("présente un nouvel événement, sans barre de statut", () => {
    renderWithProviders(<EventEditor canWrite canPublish />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Nouvel événement");
    expect(
      screen.getByText("L'événement est créé en brouillon : vous le publierez quand il sera prêt."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Tous les événements" })).toHaveAttribute(
      "href",
      "/fr/admin/evenements",
    );
    expect(
      screen.queryByRole("group", { name: "Actions sur l'événement" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Créer le brouillon" })).toBeInTheDocument();
  });

  it("montre le statut d'un événement publié et le lien vers sa fiche", () => {
    const event = makeAdminEvent({
      status: "Publié",
      slug: "atelier-vision",
      updatedAt: "2026-12-05T14:04:00Z",
    });
    renderWithProviders(<EventEditor event={event} canWrite canPublish />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Atelier vision");
    expect(screen.getByText("Publié")).toBeInTheDocument();
    expect(screen.getByText("Modifié le 5 décembre 2026 à 14h04")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Voir la page publique (nouvel onglet)" }),
    ).toHaveAttribute("href", "/fr/evenements/atelier-vision");
    expect(screen.getByRole("button", { name: "Dépublier" })).toBeInTheDocument();
  });

  it("n'affiche le lien vers la fiche que pour un événement publié", () => {
    renderWithProviders(<EventEditor event={makeAdminEvent()} canWrite canPublish />);

    expect(screen.getByText("Brouillon")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /fiche publique/ })).not.toBeInTheDocument();
  });

  it("annonce le résultat d'une action dans la région de statut", async () => {
    changeMock.mockResolvedValue({ ok: true, message: "Événement publié : il est en ligne." });
    renderWithProviders(<EventEditor event={makeAdminEvent()} canWrite canPublish />);
    const status = screen.getByRole("status");

    expect(status).toBeEmptyDOMElement();
    await userEvent.click(screen.getByRole("button", { name: "Publier" }));

    await waitFor(() => expect(status).toHaveTextContent("Événement publié : il est en ligne."));
    expect(status.firstChild).toHaveClass("border-primary");
  });

  it("annonce un échec de l'enregistrement en rouge", async () => {
    updateMock.mockResolvedValue({ ok: false, message: "L'action n'a pas abouti." });
    renderWithProviders(<EventEditor event={makeAdminEvent()} canWrite canPublish />);

    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }));

    const status = screen.getByRole("status");
    await waitFor(() => expect(status).toHaveTextContent("L'action n'a pas abouti."));
    expect(status.firstChild).toHaveClass("text-destructive");
  });

  it("passe le formulaire en lecture seule sans events:write", () => {
    renderWithProviders(
      <EventEditor event={makeAdminEvent()} canWrite={false} canPublish={false} />,
    );

    expect(screen.queryByRole("button", { name: "Enregistrer" })).not.toBeInTheDocument();
    expect(
      screen.queryByRole("group", { name: "Actions sur l'événement" }),
    ).not.toBeInTheDocument();
  });

  it("mène aux inscrits d'un événement à formulaire interne, avec le droit de les voir", () => {
    const event = makeAdminEvent({ registrationMode: "Formulaire interne", capacity: 50 });
    const { unmount } = renderWithProviders(
      <EventEditor event={event} canWrite canPublish canViewRegistrations />,
    );
    expect(screen.getByRole("link", { name: "Voir les inscrits" })).toHaveAttribute(
      "href",
      `/fr/admin/evenements/${event.id}/inscrits`,
    );
    unmount();

    renderWithProviders(<EventEditor event={event} canWrite canPublish />);
    expect(screen.queryByRole("link", { name: "Voir les inscrits" })).not.toBeInTheDocument();
  });
});

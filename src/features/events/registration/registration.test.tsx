import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { stubFetch } from "@/test/api";
import { jsonResponse, makeEvent } from "@/test/factories";
import { renderWithProviders } from "@/test/render";
import { fakeRequest } from "@/test/request";
import { EventInfoPanel } from "../components/event-info-panel";
import { RegistrationForm } from "../components/registration-form";
import { registerToEventAction } from "./actions";
import { registrationDefaults } from "./schema";

vi.mock("next/headers", () => import("@/test/request").then((m) => m.nextHeaders));
vi.mock("next-intl/server", () => import("@/test/request").then((m) => m.intlServer));
const mock = vi.hoisted(() => ({ on: false }));
vi.mock("@/core/api/source", () => ({ isMockMode: () => mock.on }));

const values = {
  ...registrationDefaults,
  fullName: "Aminata Touré",
  email: "aminata@example.org",
  consent: true,
};

describe("registerToEventAction", () => {
  let fetchMock: ReturnType<typeof stubFetch>;
  beforeEach(() => {
    fakeRequest.reset();
    fetchMock = stubFetch();
    mock.on = false;
  });

  it("inscrit le visiteur à l'événement", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: "Inscription enregistrée." }, 201));

    await expect(registerToEventAction("fr", "hackathon agri", values)).resolves.toEqual({
      ok: true,
      message: "Inscription enregistrée.",
    });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/api/v1/events/hackathon%20agri/registrations");
    expect(JSON.parse(String(init?.body))).toEqual({
      fullName: "Aminata Touré",
      email: "aminata@example.org",
      phone: null,
      consent: true,
    });
  });

  it("revalide, et confirme sans envoi en données simulées", async () => {
    await expect(
      registerToEventAction("fr", "x", { ...values, consent: false, fullName: "A" }),
    ).resolves.toMatchObject({
      fieldErrors: {
        fullName: "Entre 2 et 150 caractères.",
        consent: "Cochez cette case pour vous inscrire.",
      },
    });
    mock.on = true;
    await expect(registerToEventAction("fr", "x", values)).resolves.toMatchObject({ ok: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("RegistrationForm", () => {
  it("envoie l'inscription", async () => {
    const action = vi.spyOn(await import("./actions"), "registerToEventAction");
    action.mockResolvedValue({ ok: true, message: "Inscription enregistrée." });
    const user = userEvent.setup();
    renderWithProviders(<RegistrationForm slug="hackathon" title="Hackathon IA" />);

    expect(screen.getByRole("heading", { name: "S'inscrire" })).toBeInTheDocument();
    expect(screen.getByText(/Réservez votre place pour « Hackathon IA »/)).toBeInTheDocument();
    await user.type(screen.getByRole("textbox", { name: /Nom complet/ }), "Aminata Touré");
    await user.type(screen.getByRole("textbox", { name: /Adresse e-mail/ }), "a@example.org");
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Confirmer mon inscription" }));

    await waitFor(() =>
      expect(action).toHaveBeenCalledWith(
        "fr",
        "hackathon",
        expect.objectContaining({ fullName: "Aminata Touré", consent: true }),
      ),
    );
    expect(await screen.findByText("Inscription enregistrée.")).toBeInTheDocument();
  });
});

describe("places restantes", () => {
  it.each([
    [12, "12 places restantes"],
    [1, "1 place restante"],
    [0, "Complet"],
  ])("affiche %i comme « %s »", (remainingPlaces, label) => {
    renderWithProviders(<EventInfoPanel event={makeEvent({ isPast: false, remainingPlaces })} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it("ne dit rien sans limite de places ou après l'événement", () => {
    renderWithProviders(<EventInfoPanel event={makeEvent({ remainingPlaces: null })} />);
    renderWithProviders(<EventInfoPanel event={makeEvent({ isPast: true, remainingPlaces: 3 })} />);
    expect(screen.queryByText("Places")).not.toBeInTheDocument();
  });
});

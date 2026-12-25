import { beforeEach, describe, expect, it, vi } from "vitest";
import { stubFetch } from "@/test/api";
import { jsonResponse } from "@/test/factories";
import { fakeRequest } from "@/test/request";
import { submitContactAction, submitPartnershipAction } from "./actions";
import { contactDefaults, partnershipDefaults } from "./schema";

vi.mock("next/headers", () => import("@/test/request").then((m) => m.nextHeaders));
vi.mock("next-intl/server", () => import("@/test/request").then((m) => m.intlServer));
const mock = vi.hoisted(() => ({ on: false }));
vi.mock("@/core/api/source", () => ({ isMockMode: () => mock.on }));

const contact = {
  ...contactDefaults,
  fullName: "Mamadou Bah",
  email: "mamadou@example.org",
  subject: "Formation",
  message: "Proposez-vous des formations ?",
};
const partnership = {
  ...partnershipDefaults,
  organization: "Orange Guinée",
  fullName: "Fatou Sow",
  jobTitle: "Responsable RSE",
  email: "fatou@example.org",
  partnershipType: "Partenariat académique",
  message: "Nous aimerions soutenir vos ateliers.",
};

describe("formulaires de contact", () => {
  let fetchMock: ReturnType<typeof stubFetch>;
  beforeEach(() => {
    fakeRequest.reset();
    fetchMock = stubFetch();
    mock.on = false;
  });

  it("envoie le message de contact", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: "Votre message a bien été envoyé." }, 201));

    await expect(submitContactAction("fr", contact)).resolves.toEqual({
      ok: true,
      message: "Votre message a bien été envoyé.",
    });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/api/v1/contact-messages");
    expect(JSON.parse(String(init?.body))).toEqual({
      fullName: "Mamadou Bah",
      email: "mamadou@example.org",
      subject: "Formation",
      message: "Proposez-vous des formations ?",
    });
  });

  it("envoie la demande de partenariat, téléphone vide compris", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: "Reçue." }, 201));

    await submitPartnershipAction("fr", partnership);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/api/v1/partnership-requests");
    expect(JSON.parse(String(init?.body))).toMatchObject({
      organization: "Orange Guinée",
      phone: null,
    });
  });

  it("signale les champs à corriger", async () => {
    await expect(
      submitPartnershipAction("fr", { ...partnership, organization: "O", message: "Court" }),
    ).resolves.toMatchObject({
      ok: false,
      fieldErrors: {
        organization: "Entre 2 et 160 caractères.",
        message: "Entre 10 et 5 000 caractères.",
      },
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("confirme sans envoi en données simulées", async () => {
    mock.on = true;
    await expect(submitContactAction("fr", contact)).resolves.toEqual({
      ok: true,
      message: "Votre message a bien été envoyé.",
    });
    await expect(submitPartnershipAction("fr", partnership)).resolves.toMatchObject({ ok: true });
    await expect(submitContactAction("fr", { ...contact, email: "x" })).resolves.toMatchObject({
      ok: false,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

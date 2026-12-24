import { beforeEach, describe, expect, it, vi } from "vitest";
import { stubFetch } from "@/test/api";
import { jsonResponse } from "@/test/factories";
import { fakeRequest } from "@/test/request";
import { submitMembershipAction } from "./actions";
import { membershipDefaults, type MembershipFormValues } from "./schema";

vi.mock("next/headers", () => import("@/test/request").then((m) => m.nextHeaders));
vi.mock("next-intl/server", () => import("@/test/request").then((m) => m.intlServer));
const mock = vi.hoisted(() => ({ on: false }));
vi.mock("@/core/api/source", () => ({ isMockMode: () => mock.on }));

const values: MembershipFormValues = {
  ...membershipDefaults,
  lastName: "Camara",
  firstName: "Awa",
  email: "awa@example.org",
  phone: "620 12 34 56",
  city: "Conakry",
  profession: "Étudiante",
  interestDomain: "Data",
  aiLevel: "Débutant",
  motivation: "Je veux apprendre l'IA avec la communauté.",
  consent: true,
};

describe("submitMembershipAction", () => {
  let fetchMock: ReturnType<typeof stubFetch>;
  beforeEach(() => {
    fakeRequest.reset();
    fetchMock = stubFetch();
    mock.on = false;
  });

  it("dépose la demande au format de l'API", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ message: "Votre demande a bien été reçue." }, 201));

    await expect(submitMembershipAction("fr", values)).resolves.toEqual({
      ok: true,
      message: "Votre demande a bien été reçue.",
    });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/api/v1/membership-requests");
    expect(JSON.parse(String(init?.body))).toEqual({
      lastName: "Camara",
      firstName: "Awa",
      email: "awa@example.org",
      phone: "620 12 34 56",
      city: "Conakry",
      profession: "Étudiante",
      interestDomain: "Data",
      aiLevel: "Débutant",
      skills: null,
      motivation: "Je veux apprendre l'IA avec la communauté.",
      consent: true,
    });
  });

  it("refuse un accord non coché et une motivation trop courte", async () => {
    await expect(
      submitMembershipAction("fr", { ...values, consent: false, motivation: "Court" }),
    ).resolves.toMatchObject({
      ok: false,
      fieldErrors: {
        consent: "Cochez cette case pour envoyer votre demande.",
        motivation: "Entre 20 et 2 000 caractères.",
      },
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("confirme sans envoi en données simulées, mais valide toujours", async () => {
    mock.on = true;
    await expect(submitMembershipAction("fr", values)).resolves.toEqual({
      ok: true,
      message: "Votre demande a bien été reçue.",
    });
    await expect(submitMembershipAction("fr", { ...values, email: "x" })).resolves.toMatchObject({
      ok: false,
      fieldErrors: { email: "Saisissez une adresse e-mail valide." },
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

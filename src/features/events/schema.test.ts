import { describe, expect, it } from "vitest";
import { makeEventPayload } from "@/test/factories";
import { mockEvents } from "./mock";
import { eventSchema, eventSummarySchema } from "./schema";

describe("eventSchema", () => {
  it("accepte une fiche de l'API et traduit ses libellés en codes", () => {
    const event = eventSchema.parse(
      makeEventPayload({ format: "En ligne", registrationMode: "Formulaire interne" }),
    );

    expect(event).toMatchObject({ format: "online", registrationMode: "internal" });
  });

  it("accepte les champs que l'API peut laisser vides", () => {
    const payload = makeEventPayload({
      summary: null,
      endsAt: null,
      location: null,
      description: null,
      publishedAt: null,
    });

    expect(eventSchema.safeParse(payload).success).toBe(true);
  });

  it("rend absolue une image servie par le backend et garde une adresse https", () => {
    const parse = (coverImageUrl: string) =>
      eventSummarySchema.parse(makeEventPayload({ coverImageUrl })).coverImageUrl;

    expect(parse("/media/a.webp")).toBe("http://localhost:8000/media/a.webp");
    expect(parse("https://cdn.example.com/a.webp")).toBe("https://cdn.example.com/a.webp");
  });

  it.each([
    ["un format inconnu", { format: "Distanciel" }],
    ["un code au lieu d'un libellé", { format: "onsite" }],
    ["une catégorie inconnue", { category: "Fête" }],
    ["une date sans fuseau", { startsAt: "2026-12-05T09:30:00" }],
    ["un intervenant sans nom", { speakers: [{ name: "", role: null }] }],
  ])("refuse %s", (_, override) => {
    expect(eventSchema.safeParse({ ...makeEventPayload(), ...override }).success).toBe(false);
  });

  it("valide les données simulées", () => {
    for (const event of mockEvents) {
      const payload = { ...event, isPast: false, canRegister: false };
      expect(eventSchema.safeParse(payload).success).toBe(true);
    }
  });
});

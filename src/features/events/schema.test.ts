import { describe, expect, it } from "vitest";
import { makeEvent } from "@/test/factories";
import { mockEvents } from "./mock";
import { eventSchema } from "./schema";

describe("eventSchema", () => {
  it("accepte un événement complet", () => {
    expect(eventSchema.safeParse(makeEvent()).success).toBe(true);
  });

  it.each([
    ["un format inconnu", { format: "distanciel" }],
    ["une date sans fuseau", { startsAt: "2026-12-05T09:30:00" }],
    [
      "une image sans texte alternatif",
      { cover: { url: "https://x.gn/a.jpg", alt: "", width: 1, height: 1 } },
    ],
    ["un statut inconnu", { status: "deleted" }],
  ])("refuse %s", (_, override) => {
    expect(eventSchema.safeParse({ ...makeEvent(), ...override }).success).toBe(false);
  });

  it("valide les données simulées", () => {
    for (const event of mockEvents) expect(eventSchema.parse(event)).toEqual(event);
  });
});

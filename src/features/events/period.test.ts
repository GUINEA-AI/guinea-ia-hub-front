import { describe, expect, it } from "vitest";
import { eventsHref, isEventPast, parseEventsQuery } from "./period";

describe("isEventPast", () => {
  const event = { startsAt: "2026-12-05T09:30:00Z", endsAt: "2026-12-05T13:00:00Z" };
  const start = Date.parse(event.startsAt);
  const end = Date.parse(event.endsAt);
  const MINUTE = 60_000;

  it("garde un événement à venir jusqu'à sa fin, incluse", () => {
    expect(isEventPast(event, end - MINUTE)).toBe(false);
    expect(isEventPast(event, end)).toBe(false);
    expect(isEventPast(event, end + MINUTE)).toBe(true);
  });

  it("sans date de fin, termine l'événement à son début", () => {
    const noEnd = { ...event, endsAt: null };

    expect(isEventPast(noEnd, start)).toBe(false);
    expect(isEventPast(noEnd, start + MINUTE)).toBe(true);
  });
});

describe("parseEventsQuery", () => {
  it("affiche par défaut la première page des événements à venir", () => {
    expect(parseEventsQuery({})).toEqual({ period: "upcoming", page: 1 });
  });

  it("lit la période et la page", () => {
    expect(parseEventsQuery({ periode: "passes", page: "3" })).toEqual({ period: "past", page: 3 });
    expect(parseEventsQuery({ periode: "a-venir" })).toEqual({ period: "upcoming", page: 1 });
  });

  it.each([
    ["une période inconnue", { periode: "demain" }],
    ["une page négative", { page: "-2" }],
    ["une page nulle", { page: "0" }],
    ["une page décimale", { page: "1.5" }],
    ["une page non numérique", { page: "deux" }],
    ["un paramètre répété", { page: ["1", "2"] }],
  ])("retombe sur la valeur par défaut avec %s", (_, searchParams) => {
    expect(parseEventsQuery(searchParams)).toEqual({ period: "upcoming", page: 1 });
  });
});

describe("eventsHref", () => {
  it("n'ajoute que les paramètres utiles", () => {
    expect(eventsHref("upcoming")).toBe("/evenements");
    expect(eventsHref("upcoming", 2)).toBe("/evenements?page=2");
    expect(eventsHref("past")).toBe("/evenements?periode=passes");
    expect(eventsHref("past", 3)).toBe("/evenements?periode=passes&page=3");
  });

  it("produit des liens que parseEventsQuery relit à l'identique", () => {
    const href = eventsHref("past", 2);
    const params = Object.fromEntries(new URL(href, "http://localhost").searchParams);

    expect(parseEventsQuery(params)).toEqual({ period: "past", page: 2 });
  });
});

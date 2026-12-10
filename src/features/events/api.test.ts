import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/core/api/client";
import { freezeToday, stubFetch } from "@/test/api";
import { jsonResponse, makeEventPayload, makeMockEvent } from "@/test/factories";
import {
  getEventBySlug,
  getEventCounts,
  getEvents,
  getPastEvents,
  getRelatedEvents,
  getUpcomingEvents,
} from "./api";
import type { MockEvent } from "./mock";

const state = vi.hoisted(() => ({ mockMode: true, events: [] as MockEvent[] }));
const isMockMode = vi.hoisted(() => vi.fn<(module: string) => boolean>(() => state.mockMode));
vi.mock("@/core/api/source", () => ({ isMockMode }));
vi.mock("./mock", () => ({
  get mockEvents() {
    return state.events;
  },
}));

const titles = (events: { title: string }[]) => events.map((event) => event.title);

describe("events api, données simulées", () => {
  beforeEach(() => {
    freezeToday("2026-11-08T12:00:00Z");
    state.mockMode = true;
    state.events = [
      makeMockEvent({
        title: "Lointain",
        startsAt: "2027-02-13T15:00:00Z",
        endsAt: "2027-02-13T18:00:00Z",
      }),
      makeMockEvent({
        title: "Ancien",
        startsAt: "2026-06-14T10:00:00Z",
        endsAt: "2026-06-14T13:00:00Z",
      }),
      makeMockEvent({
        title: "En cours",
        startsAt: "2026-11-07T08:00:00Z",
        endsAt: "2026-11-09T18:00:00Z",
      }),
      makeMockEvent({
        title: "Récent",
        startsAt: "2026-08-20T10:00:00Z",
        endsAt: "2026-08-20T16:00:00Z",
      }),
      makeMockEvent({
        title: "Proche",
        startsAt: "2026-12-05T09:30:00Z",
        endsAt: "2026-12-05T13:00:00Z",
      }),
      makeMockEvent({
        title: "Brouillon",
        status: "draft",
        startsAt: "2026-12-01T09:00:00Z",
        endsAt: "2026-12-01T10:00:00Z",
      }),
    ];
  });

  it("trie les événements à venir du plus proche au plus lointain, sans les brouillons", async () => {
    expect(titles(await getUpcomingEvents())).toEqual(["En cours", "Proche", "Lointain"]);
  });

  it("trie les événements passés du plus récent au plus ancien", async () => {
    expect(titles(await getPastEvents())).toEqual(["Récent", "Ancien"]);
  });

  it("respecte la limite", async () => {
    expect(titles(await getUpcomingEvents({ limit: 1 }))).toEqual(["En cours"]);
    expect(titles(await getPastEvents({ limit: 1 }))).toEqual(["Récent"]);
  });

  it("renvoie des résumés, sans les champs de la fiche", async () => {
    const [event] = await getUpcomingEvents({ limit: 1 });
    expect(event).not.toHaveProperty("description");
    expect(event).not.toHaveProperty("status");
  });

  it("pagine une période et donne son total", async () => {
    const page = await getEvents("upcoming", { page: 2, pageSize: 2 });

    expect(titles(page.items)).toEqual(["Lointain"]);
    expect(page).toMatchObject({ page: 2, pageSize: 2, total: 3 });
  });

  it("renvoie une page vide au-delà de la dernière", async () => {
    await expect(getEvents("past", { page: 5 })).resolves.toMatchObject({ items: [], total: 2 });
  });

  it("compte les événements de chaque période", async () => {
    await expect(getEventCounts()).resolves.toEqual({ upcoming: 3, past: 2 });
  });

  it("propose les prochains événements sans celui de la fiche", async () => {
    const current = state.events[2].slug;

    expect(titles(await getRelatedEvents(current, 2))).toEqual(["Proche", "Lointain"]);
    expect(titles(await getRelatedEvents("autre", 2))).toEqual(["En cours", "Proche"]);
  });

  it("trouve un événement publié par son slug et indique s'il est passé", async () => {
    await expect(getEventBySlug(state.events[0].slug)).resolves.toMatchObject({
      title: "Lointain",
      isPast: false,
    });
    await expect(getEventBySlug(state.events[1].slug)).resolves.toMatchObject({
      title: "Ancien",
      isPast: true,
    });
  });

  it("renvoie null pour un slug inconnu ou un brouillon", async () => {
    await expect(getEventBySlug("inconnu")).resolves.toBeNull();
    await expect(getEventBySlug(state.events[5].slug)).resolves.toBeNull();
  });

  it("calcule l'inscription comme le backend : ouverte avant la fin, sauf mode « Aucune »", async () => {
    state.events = [
      makeMockEvent({ slug: "lien", registrationMode: "Lien externe" }),
      makeMockEvent({ slug: "libre", registrationMode: "Aucune" }),
      makeMockEvent({
        slug: "passe",
        registrationMode: "Lien externe",
        startsAt: "2026-06-14T10:00:00Z",
        endsAt: null,
      }),
    ];

    await expect(getEventBySlug("lien")).resolves.toMatchObject({
      registrationMode: "external",
      canRegister: true,
    });
    await expect(getEventBySlug("libre")).resolves.toMatchObject({ canRegister: false });
    await expect(getEventBySlug("passe")).resolves.toMatchObject({
      isPast: true,
      canRegister: false,
    });
  });

  it("consulte le réglage du module events", async () => {
    await getUpcomingEvents();
    expect(isMockMode).toHaveBeenCalledWith("events");
  });
});

describe("events api, mode API", () => {
  beforeEach(() => {
    state.mockMode = false;
  });

  it("demande les événements à venir avec offset et limit", async () => {
    const fetchMock = stubFetch();
    const event = makeEventPayload({ title: "Atelier" });
    fetchMock.mockResolvedValue(jsonResponse({ items: [event], total: 1, offset: 0, limit: 3 }));

    expect(titles(await getUpcomingEvents({ limit: 3 }))).toEqual(["Atelier"]);
    expect(fetchMock.mock.calls[0][0]).toBe(
      "http://localhost:8000/api/v1/events?when=upcoming&offset=0&limit=3",
    );
  });

  it("convertit la page voulue en offset, et la réponse en page numérotée", async () => {
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValue(jsonResponse({ items: [], total: 12, offset: 10, limit: 10 }));

    await expect(getEvents("past", { page: 2 })).resolves.toEqual({
      items: [],
      total: 12,
      page: 2,
      pageSize: 10,
    });
    expect(fetchMock.mock.calls[0][0]).toBe(
      "http://localhost:8000/api/v1/events?when=past&offset=10&limit=10",
    );
  });

  it("traduit les libellés de la fiche reçue et garde l'état calculé par le backend", async () => {
    const event = makeEventPayload({
      format: "Hybride",
      registrationMode: "Lien externe",
      isPast: true,
      coverImageUrl: "/media/evenements/atelier.webp",
    });
    stubFetch().mockResolvedValue(jsonResponse(event));

    await expect(getEventBySlug(event.slug)).resolves.toMatchObject({
      format: "hybrid",
      registrationMode: "external",
      isPast: true,
      coverImageUrl: "http://localhost:8000/media/evenements/atelier.webp",
    });
  });

  it("lève une ApiError si la réponse est invalide", async () => {
    stubFetch().mockResolvedValue(jsonResponse({ items: [{ title: "Sans slug" }] }));

    await expect(getPastEvents()).rejects.toBeInstanceOf(ApiError);
  });

  it("renvoie null quand la fiche n'existe pas", async () => {
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValue(
      jsonResponse(
        { error: { code: "ressource_introuvable", message: "Événement introuvable." } },
        404,
      ),
    );

    await expect(getEventBySlug("été 2027")).resolves.toBeNull();
    expect(fetchMock.mock.calls[0][0]).toBe(
      "http://localhost:8000/api/v1/events/%C3%A9t%C3%A9%202027",
    );
  });
});

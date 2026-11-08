import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/core/api/client";
import { freezeToday, stubFetch } from "@/test/api";
import { jsonResponse, makeEvent } from "@/test/factories";
import { getEventBySlug, getPastEvents, getUpcomingEvents } from "./api";
import type { Event } from "./schema";

const state = vi.hoisted(() => ({ mockMode: true, events: [] as Event[] }));
vi.mock("@/core/api/source", () => ({ isMockMode: () => state.mockMode }));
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
      makeEvent({
        title: "Lointain",
        startsAt: "2027-02-13T15:00:00Z",
        endsAt: "2027-02-13T18:00:00Z",
      }),
      makeEvent({
        title: "Ancien",
        startsAt: "2026-06-14T10:00:00Z",
        endsAt: "2026-06-14T13:00:00Z",
      }),
      makeEvent({
        title: "En cours",
        startsAt: "2026-11-07T08:00:00Z",
        endsAt: "2026-11-09T18:00:00Z",
      }),
      makeEvent({
        title: "Récent",
        startsAt: "2026-08-20T10:00:00Z",
        endsAt: "2026-08-20T16:00:00Z",
      }),
      makeEvent({
        title: "Proche",
        startsAt: "2026-12-05T09:30:00Z",
        endsAt: "2026-12-05T13:00:00Z",
      }),
      makeEvent({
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

  it("trouve un événement publié par son slug", async () => {
    const slug = state.events[0].slug;
    await expect(getEventBySlug(slug)).resolves.toMatchObject({ title: "Lointain" });
  });

  it("renvoie null pour un slug inconnu ou un brouillon", async () => {
    await expect(getEventBySlug("inconnu")).resolves.toBeNull();
    await expect(getEventBySlug(state.events[5].slug)).resolves.toBeNull();
  });
});

describe("events api, mode API", () => {
  beforeEach(() => {
    state.mockMode = false;
  });

  it("demande les événements à venir paginés", async () => {
    const fetchMock = stubFetch();
    const event = makeEvent({ title: "Atelier" });
    fetchMock.mockResolvedValue(jsonResponse({ items: [event], page: 1, pageSize: 3, total: 1 }));

    expect(titles(await getUpcomingEvents({ limit: 3 }))).toEqual(["Atelier"]);
    expect(fetchMock.mock.calls[0][0]).toBe(
      "http://localhost:8000/api/v1/events?when=upcoming&page=1&pageSize=3",
    );
  });

  it("lève une ApiError si la réponse est invalide", async () => {
    stubFetch().mockResolvedValue(jsonResponse({ items: [{ title: "Sans slug" }] }));

    await expect(getPastEvents()).rejects.toBeInstanceOf(ApiError);
  });

  it("renvoie null quand la fiche n'existe pas", async () => {
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValue(jsonResponse({ title: "Not Found" }, 404));

    await expect(getEventBySlug("été 2027")).resolves.toBeNull();
    expect(fetchMock.mock.calls[0][0]).toBe(
      "http://localhost:8000/api/v1/events/%C3%A9t%C3%A9%202027",
    );
  });
});

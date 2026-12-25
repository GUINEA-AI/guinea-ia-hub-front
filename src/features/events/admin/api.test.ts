import { beforeEach, describe, expect, it, vi } from "vitest";
import { ACCESS_COOKIE } from "@/core/auth/tokens";
import { stubFetch } from "@/test/api";
import { jsonResponse, makeEventAdminPayload } from "@/test/factories";
import { fakeRequest } from "@/test/request";
import {
  changeEventStatus,
  createEvent,
  deleteEvent,
  exportRegistrations,
  getAdminEvent,
  listAdminEvents,
  listRegistrations,
  updateEvent,
} from "./api";
import { eventInputSchema, toEventFormValues } from "./schema";

vi.mock("next/headers", () => import("@/test/request").then((m) => m.nextHeaders));

const API = "http://localhost:8000/api/v1/admin/events";
let fetchMock: ReturnType<typeof stubFetch>;

/** L'URL, la méthode et le corps du premier appel. */
function lastCall() {
  const [url, init] = fetchMock.mock.calls[0];
  return {
    url,
    method: init?.method,
    body: init?.body ? JSON.parse(String(init.body)) : undefined,
  };
}

describe("API des événements du back-office", () => {
  beforeEach(() => {
    fakeRequest.reset();
    fakeRequest.cookies.set(ACCESS_COOKIE, "acces");
    fetchMock = stubFetch();
  });

  it("liste une page filtrée, avec les libellés du backend", async () => {
    const payload = makeEventAdminPayload({ status: "Publié" });
    fetchMock.mockResolvedValue(
      jsonResponse({ items: [payload], total: 21, offset: 20, limit: 20 }),
    );

    const page = await listAdminEvents({
      q: "atelier IA",
      status: "published",
      category: "Atelier",
      when: "upcoming",
      page: 2,
    });

    expect(page).toMatchObject({ page: 2, pageSize: 20, total: 21 });
    expect(page.items[0]).toMatchObject({ id: payload.id, status: "published" });
    expect(lastCall()).toEqual({
      url: `${API}?offset=20&limit=20&q=atelier+IA&status=Publi%C3%A9&category=Atelier&when=upcoming`,
      method: "GET",
      body: undefined,
    });
  });

  it("liste la première page sans filtre", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ items: [], total: 0, offset: 0, limit: 20 }));

    await listAdminEvents();

    expect(lastCall().url).toBe(`${API}?offset=0&limit=20`);
  });

  it("lit un événement, et renvoie null sur une 404", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(makeEventAdminPayload({ id: "evt/1" })));
    await expect(getAdminEvent("evt/1")).resolves.toMatchObject({ id: "evt/1", status: "draft" });
    expect(lastCall().url).toBe(`${API}/evt%2F1`);

    fetchMock.mockResolvedValueOnce(jsonResponse({}, 404));
    await expect(getAdminEvent("inconnu")).resolves.toBeNull();
  });

  it("propage les autres erreurs de lecture", async () => {
    fetchMock.mockResolvedValue(jsonResponse({}, 503));
    await expect(getAdminEvent("evt-1")).rejects.toMatchObject({ status: 503 });
  });

  it("crée un événement", async () => {
    const input = eventInputSchema.parse({
      ...toEventFormValues(),
      title: "Atelier IA",
      category: "Atelier",
      startsAt: "2026-12-05T09:30",
      location: "Conakry",
    });
    fetchMock.mockResolvedValue(jsonResponse(makeEventAdminPayload({ id: "evt-9" }), 201));

    await expect(createEvent(input)).resolves.toMatchObject({ id: "evt-9" });
    expect(lastCall()).toEqual({ url: API, method: "POST", body: input });
  });

  it("modifie seulement les champs envoyés", async () => {
    fetchMock.mockResolvedValue(jsonResponse(makeEventAdminPayload({ id: "evt-1" })));

    await updateEvent("evt-1", { summary: "Nouveau résumé" });

    expect(lastCall()).toEqual({
      url: `${API}/evt-1`,
      method: "PATCH",
      body: { summary: "Nouveau résumé" },
    });
  });

  it("supprime un événement", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await expect(deleteEvent("evt-1")).resolves.toBeUndefined();
    expect(lastCall()).toMatchObject({ url: `${API}/evt-1`, method: "DELETE" });
  });

  it("change le statut par l'endpoint de l'action", async () => {
    fetchMock.mockResolvedValue(jsonResponse(makeEventAdminPayload({ status: "Publié" })));

    await expect(changeEventStatus("evt-1", "publish")).resolves.toMatchObject({
      status: "published",
    });
    expect(lastCall()).toMatchObject({ url: `${API}/evt-1/publish`, method: "POST" });
  });

  it("liste les inscrits et télécharge leur export", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        items: [
          {
            id: "ins-1",
            eventId: "evt-1",
            fullName: "Aminata Touré",
            email: "a@example.org",
            phone: null,
            createdAt: "2026-12-24T13:16:00Z",
          },
        ],
        total: 1,
        offset: 20,
        limit: 20,
      }),
    );
    fetchMock.mockResolvedValueOnce(
      new Response("Nom\nTouré", {
        headers: { "Content-Disposition": 'attachment; filename="i.csv"' },
      }),
    );

    const page = await listRegistrations("evt-1", 2);
    expect(page.items[0]).toMatchObject({ fullName: "Aminata Touré" });
    expect(fetchMock.mock.calls[0][0]).toBe(`${API}/evt-1/registrations?offset=20&limit=20`);
    await expect(exportRegistrations("evt-1")).resolves.toMatchObject({ filename: "i.csv" });
    expect(fetchMock.mock.calls[1][0]).toBe(`${API}/evt-1/registrations/export`);
    fetchMock.mockResolvedValueOnce(jsonResponse({ items: [], total: 0, offset: 0, limit: 20 }));
    await listRegistrations("evt-1");
    expect(fetchMock.mock.calls[2][0]).toBe(`${API}/evt-1/registrations?offset=0&limit=20`);
  });
});

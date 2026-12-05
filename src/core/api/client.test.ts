import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { stubFetch } from "@/test/api";
import { VISITOR_IP } from "@/test/auth";
import { jsonResponse } from "@/test/factories";
import { ApiError, apiGet, apiGetOrNull, apiRequest } from "./client";

const env = vi.hoisted(() => ({ NEXT_PUBLIC_API_URL: "https://api.guinea-ia.org/api" }));
vi.mock("@/lib/env", () => ({ env }));

const schema = z.object({ name: z.string() });
let fetchMock: ReturnType<typeof stubFetch>;

async function expectApiError(promise: Promise<unknown>, status: number | undefined) {
  const error = await promise.catch((caught: unknown) => caught);
  expect(error).toBeInstanceOf(ApiError);
  expect(error).toHaveProperty("status", status);
}

describe("apiGet", () => {
  beforeEach(() => {
    fetchMock = stubFetch();
  });

  afterEach(() => {
    env.NEXT_PUBLIC_API_URL = "https://api.guinea-ia.org/api";
  });

  it("appelle l'API et renvoie la réponse validée", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ name: "Guinea AI", extra: true }));

    await expect(apiGet("/v1/events", schema)).resolves.toEqual({ name: "Guinea AI" });
    expect(fetchMock).toHaveBeenCalledWith("https://api.guinea-ia.org/api/v1/events", {
      headers: { Accept: "application/json" },
    });
  });

  it("ne double pas la barre oblique de l'URL de base", async () => {
    env.NEXT_PUBLIC_API_URL = "https://api.guinea-ia.org/api/";
    fetchMock.mockResolvedValue(jsonResponse({ name: "Guinea AI" }));

    await apiGet("/v1/news", schema);

    expect(fetchMock.mock.calls[0][0]).toBe("https://api.guinea-ia.org/api/v1/news");
  });

  it("lève une ApiError sur une erreur HTTP", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ title: "Erreur" }, 500));
    await expectApiError(apiGet("/v1/events", schema), 500);
  });

  it("lève une ApiError si l'API est injoignable", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    await expectApiError(apiGet("/v1/events", schema), undefined);
  });

  it("lève une ApiError si la réponse n'est pas du JSON", async () => {
    fetchMock.mockResolvedValue(new Response("<html>", { status: 200 }));
    await expectApiError(apiGet("/v1/events", schema), 200);
  });

  it("lève une ApiError si la réponse ne respecte pas le schéma", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ name: 42 }));
    await expect(apiGet("/v1/events", schema)).rejects.toThrow("réponse invalide");
  });

  describe("apiGetOrNull", () => {
    it("renvoie null sur une 404", async () => {
      fetchMock.mockResolvedValue(jsonResponse({ title: "Introuvable" }, 404));
      await expect(apiGetOrNull("/v1/events/inconnu", schema)).resolves.toBeNull();
    });

    it("propage les autres erreurs", async () => {
      fetchMock.mockResolvedValue(jsonResponse({}, 503));
      await expectApiError(apiGetOrNull("/v1/events/atelier", schema), 503);
    });

    it("renvoie la ressource trouvée", async () => {
      fetchMock.mockResolvedValue(jsonResponse({ name: "Atelier" }));
      await expect(apiGetOrNull("/v1/events/atelier", schema)).resolves.toEqual({
        name: "Atelier",
      });
    });
  });
});

describe("apiRequest", () => {
  beforeEach(() => {
    fetchMock = stubFetch();
  });

  const errorBody = (details: unknown) => ({
    error: { code: "donnees_invalides", message: "L'événement est incohérent.", details },
  });

  it("envoie le jeton, l'IP du visiteur et le corps en JSON", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ name: "Atelier" }, 201));

    await expect(
      apiRequest("POST", "/v1/admin/events", {
        schema,
        body: { title: "Atelier" },
        token: "jeton",
        clientIp: VISITOR_IP,
      }),
    ).resolves.toEqual({ name: "Atelier" });

    expect(fetchMock).toHaveBeenCalledWith("https://api.guinea-ia.org/api/v1/admin/events", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: "Bearer jeton",
        "X-Forwarded-For": VISITOR_IP,
      },
      body: '{"title":"Atelier"}',
      cache: "no-store",
    });
  });

  it("n'envoie ni corps ni en-têtes facultatifs quand ils manquent, et ignore la réponse sans schéma", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await expect(apiRequest("DELETE", "/v1/admin/events/1")).resolves.toBeUndefined();
    expect(fetchMock.mock.calls[0][1]).toEqual({
      method: "DELETE",
      headers: { Accept: "application/json" },
      body: undefined,
      cache: "no-store",
    });
  });

  it("reprend le message, le code et les erreurs par champ du backend", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        errorBody({
          fields: { endsAt: "La fin doit être postérieure au début." },
          errors: [
            { field: "title", msg: "Au moins 3 caractères." },
            { field: "endsAt", msg: "Doublon ignoré." },
            { field: null, msg: "Corps invalide." },
          ],
        }),
        422,
      ),
    );

    const error = await apiRequest("PATCH", "/v1/admin/events/1", { body: {} }).catch(
      (caught: unknown) => caught,
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      message: "L'événement est incohérent.",
      status: 422,
      code: "donnees_invalides",
      fieldErrors: {
        endsAt: "La fin doit être postérieure au début.",
        title: "Au moins 3 caractères.",
      },
    });
  });

  it("accepte une erreur sans détails", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ error: { code: "conflit", message: "Déjà publié." } }, 409),
    );
    await expect(apiRequest("POST", "/v1/admin/events/1/publish")).rejects.toMatchObject({
      message: "Déjà publié.",
      code: "conflit",
      fieldErrors: {},
    });
  });

  it("garde un message technique quand l'erreur n'a pas le format du backend", async () => {
    fetchMock.mockResolvedValue(new Response("<html>", { status: 502 }));
    await expect(apiRequest("GET", "/v1/auth/me")).rejects.toMatchObject({
      message: "GET /v1/auth/me : HTTP 502",
      status: 502,
      code: undefined,
    });
  });

  it("lève une ApiError si l'API est injoignable", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    await expectApiError(apiRequest("GET", "/v1/auth/me"), undefined);
  });

  it("lève une ApiError si la réponse ne respecte pas le schéma ou n'est pas du JSON", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ name: 42 }));
    await expect(apiRequest("GET", "/v1/auth/me", { schema })).rejects.toThrow("réponse invalide");

    fetchMock.mockResolvedValueOnce(new Response("<html>", { status: 200 }));
    await expect(apiRequest("GET", "/v1/auth/me", { schema })).rejects.toThrow("réponse invalide");
  });
});

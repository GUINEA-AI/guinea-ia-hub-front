import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { stubFetch } from "@/test/api";
import { jsonResponse } from "@/test/factories";
import { ApiError, apiGet, apiGetOrNull } from "./client";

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

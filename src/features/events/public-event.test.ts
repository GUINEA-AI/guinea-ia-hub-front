import { describe, expect, it } from "vitest";
import { stubFetch } from "@/test/api";
import { isPublicEventMissing, publicEventSlug } from "./public-event";

describe("publicEventSlug", () => {
  it("reconnaît la fiche d'un événement", () => {
    expect(publicEventSlug("/evenements/atelier-prompting")).toBe("atelier-prompting");
    expect(publicEventSlug("/evenements/atelier-prompting/")).toBe("atelier-prompting");
  });

  it("décode le slug", () => {
    expect(publicEventSlug("/evenements/caf%C3%A9")).toBe("café");
  });

  it("ignore les autres adresses", () => {
    for (const path of [
      "/evenements",
      "/evenements/",
      "/admin/evenements/xyz",
      "/",
      "/evenements/a/b",
    ]) {
      expect(publicEventSlug(path)).toBeNull();
    }
  });

  it("ignore un slug mal encodé", () => {
    expect(publicEventSlug("/evenements/%E0%A4%A")).toBeNull();
  });
});

describe("isPublicEventMissing", () => {
  it("un 404 de l'API signifie que la fiche n'existe pas", async () => {
    stubFetch().mockResolvedValue(new Response(null, { status: 404 }));
    await expect(isPublicEventMissing("xyz")).resolves.toBe(true);
  });

  it("une fiche servie par l'API existe", async () => {
    stubFetch().mockResolvedValue(new Response("{}", { status: 200 }));
    await expect(isPublicEventMissing("xyz")).resolves.toBe(false);
  });

  it("une erreur de l'API ne conclut rien", async () => {
    stubFetch().mockResolvedValue(new Response(null, { status: 500 }));
    await expect(isPublicEventMissing("xyz")).resolves.toBe(false);
  });

  it("une API injoignable ne conclut rien", async () => {
    stubFetch().mockRejectedValue(new Error("ECONNREFUSED"));
    await expect(isPublicEventMissing("xyz")).resolves.toBe(false);
  });

  it("interroge la fiche publique, sans lire le corps", async () => {
    const fetchMock = stubFetch().mockResolvedValue(new Response("{}", { status: 200 }));
    await isPublicEventMissing("café");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/api/v1/events/caf%C3%A9");
    expect(init?.headers).toEqual({ Accept: "application/json" });
  });
});

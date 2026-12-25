import { describe, expect, it, vi } from "vitest";
import { stubFetch } from "@/test/api";
import { jsonResponse } from "@/test/factories";
import { fallbackChoices, loadChoices } from "./choices";

vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));
const mock = vi.hoisted(() => ({ on: false }));
vi.mock("@/core/api/source", () => ({ isMockMode: () => mock.on }));

describe("loadChoices", () => {
  it("lit les listes du backend", async () => {
    const choices = { ...fallbackChoices, cities: ["Conakry"], eventFormats: ["En ligne"] };
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValue(jsonResponse(choices));

    await expect(loadChoices("membership")).resolves.toMatchObject({ cities: ["Conakry"] });
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/api/v1/meta/choices");
  });

  it("garde les listes connues quand l'API ne répond pas", async () => {
    stubFetch().mockRejectedValue(new TypeError("réseau"));
    await expect(loadChoices("membership")).resolves.toEqual(fallbackChoices);
  });

  it("n'appelle pas l'API en données simulées", async () => {
    mock.on = true;
    const fetchMock = stubFetch();
    await expect(loadChoices("membership")).resolves.toEqual(fallbackChoices);
    expect(fetchMock).not.toHaveBeenCalled();
    mock.on = false;
  });
});

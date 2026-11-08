import { describe, expect, it, vi } from "vitest";
import { stubFetch } from "@/test/api";
import { jsonResponse } from "@/test/factories";
import { getStats } from "./api";
import { mockStats } from "./mock";

const source = vi.hoisted(() => ({ mockMode: true }));
vi.mock("@/core/api/source", () => ({ isMockMode: () => source.mockMode }));

describe("getStats", () => {
  it("renvoie les chiffres simulés", async () => {
    source.mockMode = true;
    await expect(getStats()).resolves.toEqual(mockStats);
  });

  it("interroge GET /stats en mode API", async () => {
    source.mockMode = false;
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValue(
      jsonResponse({ members: 2000, events: 20, projects: 15, regions: 8 }),
    );

    await expect(getStats()).resolves.toMatchObject({ members: 2000 });
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/api/v1/stats");
  });
});

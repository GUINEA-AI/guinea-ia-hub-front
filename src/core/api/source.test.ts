import { afterEach, describe, expect, it, vi } from "vitest";

async function loadWith(mockModules: string) {
  vi.resetModules();
  vi.stubEnv("MOCK_MODULES", mockModules);
  return (await import("./source")).isMockMode;
}

describe("isMockMode", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("ne simule que les modules listés", async () => {
    const isMockMode = await loadWith("news, home");

    expect(isMockMode("news")).toBe(true);
    expect(isMockMode("home")).toBe(true);
    expect(isMockMode("events")).toBe(false);
  });

  it("simule tous les modules avec *", async () => {
    expect((await loadWith("*"))("events")).toBe(true);
  });

  it("ne simule rien avec une liste vide", async () => {
    expect((await loadWith(""))("events")).toBe(false);
  });
});

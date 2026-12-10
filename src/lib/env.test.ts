import { describe, expect, it } from "vitest";
import { env, parseEnv } from "./env";

const validSource = {
  NEXT_PUBLIC_SITE_URL: "https://guinea-ia.org",
  NEXT_PUBLIC_API_URL: "https://api.guinea-ia.org",
  MOCK_MODULES: "news,home",
};

describe("parseEnv", () => {
  it("renvoie les variables typées", () => {
    expect(parseEnv(validSource)).toEqual({
      NEXT_PUBLIC_SITE_URL: "https://guinea-ia.org",
      NEXT_PUBLIC_API_URL: "https://api.guinea-ia.org",
      MOCK_MODULES: ["news", "home"],
    });
  });

  it("lit MOCK_MODULES comme une liste, espaces et virgules en trop compris", () => {
    expect(parseEnv({ ...validSource, MOCK_MODULES: " events , ,news " }).MOCK_MODULES).toEqual([
      "events",
      "news",
    ]);
    expect(parseEnv({ ...validSource, MOCK_MODULES: "*" }).MOCK_MODULES).toEqual(["*"]);
    expect(parseEnv({ ...validSource, MOCK_MODULES: "" }).MOCK_MODULES).toEqual([]);
  });

  it("échoue si une variable manque", () => {
    expect(() => parseEnv({ ...validSource, NEXT_PUBLIC_SITE_URL: undefined })).toThrow(
      /NEXT_PUBLIC_SITE_URL/,
    );
  });

  it("échoue si une URL est invalide", () => {
    expect(() => parseEnv({ ...validSource, NEXT_PUBLIC_API_URL: "pas-une-url" })).toThrow(
      /NEXT_PUBLIC_API_URL/,
    );
  });

  it("échoue si MOCK_MODULES manque ou nomme un module inconnu", () => {
    expect(() => parseEnv({ ...validSource, MOCK_MODULES: undefined })).toThrow(/MOCK_MODULES/);
    expect(() => parseEnv({ ...validSource, MOCK_MODULES: "events,evenements" })).toThrow(
      /MOCK_MODULES/,
    );
  });
});

describe("env", () => {
  it("lit process.env", () => {
    expect(env.NEXT_PUBLIC_SITE_URL).toBe(process.env.NEXT_PUBLIC_SITE_URL);
  });
});

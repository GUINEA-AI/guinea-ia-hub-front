import { describe, expect, it } from "vitest";
import { env, parseEnv } from "./env";

const validSource = {
  NEXT_PUBLIC_SITE_URL: "https://guinea-ia.org",
  NEXT_PUBLIC_API_URL: "https://api.guinea-ia.org",
  USE_MOCKS: "false",
};

describe("parseEnv", () => {
  it("renvoie les variables typées", () => {
    expect(parseEnv(validSource)).toEqual({
      NEXT_PUBLIC_SITE_URL: "https://guinea-ia.org",
      NEXT_PUBLIC_API_URL: "https://api.guinea-ia.org",
      USE_MOCKS: false,
    });
  });

  it("convertit USE_MOCKS en booléen", () => {
    expect(parseEnv({ ...validSource, USE_MOCKS: "true" }).USE_MOCKS).toBe(true);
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

  it("échoue si USE_MOCKS n'est ni true ni false", () => {
    expect(() => parseEnv({ ...validSource, USE_MOCKS: "oui" })).toThrow(/USE_MOCKS/);
  });
});

describe("env", () => {
  it("lit process.env", () => {
    expect(env.NEXT_PUBLIC_SITE_URL).toBe(process.env.NEXT_PUBLIC_SITE_URL);
  });
});

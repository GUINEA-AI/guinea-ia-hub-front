import { describe, expect, it } from "vitest";
import { env, parseEnv } from "./env";
import { resolveSiteUrl } from "./public-env";

const validSource = {
  NEXT_PUBLIC_SITE_URL: "https://guinea-ia.org",
  NEXT_PUBLIC_API_URL: "https://api.guinea-ia.org",
  MOCK_MODULES: "news,home",
  TRUSTED_PROXY_COUNT: "1",
};

describe("parseEnv", () => {
  it("renvoie les variables typées", () => {
    expect(parseEnv(validSource)).toEqual({
      NEXT_PUBLIC_SITE_URL: "https://guinea-ia.org",
      NEXT_PUBLIC_API_URL: "https://api.guinea-ia.org",
      NEXT_PUBLIC_CAPTCHA_PROVIDER: "none",
      NEXT_PUBLIC_CAPTCHA_SITE_KEY: "",
      MOCK_MODULES: ["news", "home"],
      TRUSTED_PROXY_COUNT: 1,
    });
  });

  it("exige la clé de site quand un captcha est configuré", () => {
    const turnstile = { ...validSource, NEXT_PUBLIC_CAPTCHA_PROVIDER: "turnstile" };
    expect(() => parseEnv(turnstile)).toThrow(/NEXT_PUBLIC_CAPTCHA_SITE_KEY/);
    expect(parseEnv({ ...turnstile, NEXT_PUBLIC_CAPTCHA_SITE_KEY: "0x4AAA" })).toMatchObject({
      NEXT_PUBLIC_CAPTCHA_PROVIDER: "turnstile",
      NEXT_PUBLIC_CAPTCHA_SITE_KEY: "0x4AAA",
    });
    expect(() => parseEnv({ ...validSource, NEXT_PUBLIC_CAPTCHA_PROVIDER: "recaptcha" })).toThrow();
  });

  it("exige un nombre explicite de proxys de confiance", () => {
    expect(parseEnv({ ...validSource, TRUSTED_PROXY_COUNT: "0" }).TRUSTED_PROXY_COUNT).toBe(0);
    for (const value of [undefined, "", "-1", "1.5", "un", "6"]) {
      expect(() => parseEnv({ ...validSource, TRUSTED_PROXY_COUNT: value })).toThrow(
        /TRUSTED_PROXY_COUNT/,
      );
    }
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
    expect(env.NEXT_PUBLIC_API_URL).toBe(process.env.NEXT_PUBLIC_API_URL);
  });
});

describe("resolveSiteUrl", () => {
  it("prend l'adresse donnée, sinon celle de Vercel, sinon le serveur local", () => {
    expect(resolveSiteUrl("https://guinea-ia.org", "hub.vercel.app")).toBe("https://guinea-ia.org");
    expect(resolveSiteUrl(undefined, "hub.vercel.app")).toBe("https://hub.vercel.app");
    expect(resolveSiteUrl("", undefined)).toBe("http://localhost:3000");
  });
});

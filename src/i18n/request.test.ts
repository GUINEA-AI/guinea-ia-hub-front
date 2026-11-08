import type { Locale } from "next-intl";
import { beforeEach, describe, expect, it, vi } from "vitest";
import fr from "../../messages/fr.json";
import requestConfig from "./request";

const { localeParam } = vi.hoisted(() => ({ localeParam: vi.fn<() => Promise<string>>() }));

vi.mock("next-intl/server", () => ({ getRequestConfig: <T>(createConfig: T) => createConfig }));
vi.mock("next/root-params", () => ({ locale: localeParam }));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

const loadConfig = (locale?: Locale) =>
  requestConfig({ locale, requestLocale: Promise.resolve(locale) });

describe("request config", () => {
  beforeEach(() => {
    localeParam.mockReset();
  });

  it("garde la locale déjà fournie", async () => {
    await expect(loadConfig("fr")).resolves.toEqual({ locale: "fr", messages: fr });
    expect(localeParam).not.toHaveBeenCalled();
  });

  it("lit la locale dans le segment racine", async () => {
    localeParam.mockResolvedValue("fr");
    await expect(loadConfig()).resolves.toEqual({ locale: "fr", messages: fr });
  });

  it("renvoie une 404 pour une locale inconnue", async () => {
    localeParam.mockResolvedValue("de");
    await expect(loadConfig()).rejects.toThrow("NEXT_NOT_FOUND");
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";
import { stubFetch } from "@/test/api";
import { jsonResponse } from "@/test/factories";
import { isMockMode, mockMode } from "@/test/mock-mode";
import { getSiteSettings, loadSiteSettings } from "./api";
import { mockSiteSettings } from "./mock";

vi.mock("@/core/api/source", () => import("@/test/mock-mode"));

const payload = {
  slogan: "Guinea IA",
  shortPresentation: "",
  contactEmail: "contact@guinea-ia.org",
  contactPhone: null,
  address: null,
  socialLinks: {
    facebook: null,
    linkedin: "https://linkedin.com/company/x",
    whatsapp: null,
    x: null,
    youtube: null,
  },
};

describe("getSiteSettings", () => {
  beforeEach(() => {
    mockMode.enabled = false;
  });

  it("renvoie les paramètres simulés en mode données simulées", async () => {
    mockMode.enabled = true;

    await expect(getSiteSettings()).resolves.toEqual(mockSiteSettings);
    expect(isMockMode).toHaveBeenCalledWith("site");
  });

  it("lit les paramètres de l'API", async () => {
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValue(jsonResponse(payload));

    await expect(getSiteSettings()).resolves.toMatchObject({
      contactEmail: "contact@guinea-ia.org",
      socialLinks: { linkedin: "https://linkedin.com/company/x", facebook: null },
    });
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/api/v1/site/settings");
  });

  it("accepte des réseaux absents, et ignore un lien vide", async () => {
    stubFetch().mockResolvedValueOnce(jsonResponse({ ...payload, socialLinks: undefined }));
    await expect(getSiteSettings()).resolves.toMatchObject({ socialLinks: {} });

    stubFetch().mockResolvedValueOnce(jsonResponse({ ...payload, socialLinks: { youtube: "" } }));
    await expect(getSiteSettings()).resolves.toMatchObject({ socialLinks: { youtube: null } });
  });
});

describe("loadSiteSettings", () => {
  it("garde les valeurs par défaut quand l'API échoue, et journalise l'erreur", async () => {
    mockMode.enabled = false;
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    stubFetch().mockResolvedValue(jsonResponse({ error: { code: "x", message: "panne" } }, 500));

    await expect(loadSiteSettings()).resolves.toEqual(mockSiteSettings);
    expect(error).toHaveBeenCalled();
    error.mockRestore();
  });
});

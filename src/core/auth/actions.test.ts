import { beforeEach, describe, expect, it, vi } from "vitest";
import { stubFetch } from "@/test/api";
import { makeJwt, VISITOR_IP } from "@/test/auth";
import { jsonResponse } from "@/test/factories";
import { fakeRequest, i18nNavigation, RedirectError } from "@/test/request";
import { login, logout } from "./actions";
import { ACCESS_COOKIE, REFRESH_COOKIE } from "./tokens";

vi.mock("next/headers", () => import("@/test/request").then((m) => m.nextHeaders));
vi.mock("@/i18n/navigation", () => import("@/test/request").then((m) => m.i18nNavigation));

let fetchMock: ReturnType<typeof stubFetch>;

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

const typed = ["Demo", "GuineaIA2026"].join("!");
const credentials = { email: " editeur@guinea-ia.org ", password: typed };
const tokens = {
  accessToken: "acces",
  refreshToken: makeJwt(Date.now() + 86_400_000),
  tokenType: "bearer",
  expiresIn: 900,
};

describe("login", () => {
  beforeEach(() => {
    fakeRequest.reset();
    fetchMock = stubFetch();
  });

  it("pose les cookies et renvoie vers la page demandée", async () => {
    fakeRequest.headers.set("x-forwarded-for", VISITOR_IP);
    fetchMock.mockResolvedValue(jsonResponse(tokens));

    await expect(
      login("fr", {}, form({ ...credentials, suite: "/admin/evenements" })),
    ).rejects.toMatchObject({ href: "/admin/evenements" });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:8000/api/v1/auth/login");
    expect(JSON.parse(String(init?.body))).toEqual({
      email: "editeur@guinea-ia.org",
      password: credentials.password,
    });
    expect(init?.headers).toMatchObject({ "X-Forwarded-For": VISITOR_IP });
    expect(fakeRequest.cookies.get(ACCESS_COOKIE)).toBe("acces");
    expect(fakeRequest.cookies.get(REFRESH_COOKIE)).toBe(tokens.refreshToken);
  });

  it("ignore une page de retour hors du back-office", async () => {
    fetchMock.mockResolvedValue(jsonResponse(tokens));
    await expect(
      login("fr", {}, form({ ...credentials, suite: "https://pirate.example" })),
    ).rejects.toMatchObject({ href: "/admin" });
  });

  it("refuse un formulaire incomplet sans appeler l'API", async () => {
    await expect(login("fr", {}, form({ email: "pas-un-email", password: "" }))).resolves.toEqual({
      error: "invalidInput",
      email: "pas-un-email",
    });
    await expect(login("fr", {}, new FormData())).resolves.toEqual({
      error: "invalidInput",
      email: "",
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    [401, "invalidCredentials"],
    [422, "invalidInput"],
    [423, "locked"],
    [429, "tooMany"],
    [500, "unavailable"],
  ])("traduit une réponse %i en erreur « %s »", async (status, error) => {
    fetchMock.mockResolvedValue(jsonResponse({}, status));
    await expect(login("fr", {}, form(credentials))).resolves.toEqual({
      error,
      email: "editeur@guinea-ia.org",
    });
    expect(fakeRequest.cookies.size).toBe(0);
  });

  it("signale une API injoignable ou une réponse inattendue", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"));
    await expect(login("fr", {}, form(credentials))).resolves.toMatchObject({
      error: "unavailable",
    });

    fetchMock.mockResolvedValueOnce(jsonResponse({ token: "?" }));
    await expect(login("fr", {}, form(credentials))).resolves.toMatchObject({
      error: "unavailable",
    });
  });
});

describe("logout", () => {
  it("efface les cookies et renvoie vers la connexion", async () => {
    fakeRequest.cookies.set(ACCESS_COOKIE, "acces");
    fakeRequest.cookies.set(REFRESH_COOKIE, "rafraichissement");

    await expect(logout("fr")).rejects.toMatchObject({ href: "/admin/connexion" });
    expect(fakeRequest.cookies.size).toBe(0);
  });
});

describe("langue de la redirection", () => {
  it("garde la langue liée par le formulaire et ignore une langue inconnue", async () => {
    i18nNavigation.redirect.mockClear();
    fetchMock = stubFetch();
    fetchMock.mockResolvedValue(jsonResponse(tokens));

    await expect(login("fr", {}, form(credentials))).rejects.toBeInstanceOf(RedirectError);
    await expect(logout("xx")).rejects.toBeInstanceOf(RedirectError);

    expect(i18nNavigation.redirect.mock.calls.map(([{ locale }]) => locale)).toEqual(["fr", "fr"]);
  });
});

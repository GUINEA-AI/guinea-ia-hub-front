import { beforeEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { stubFetch } from "@/test/api";
import { makeUser, VISITOR_IP } from "@/test/auth";
import { jsonResponse } from "@/test/factories";
import { fakeRequest } from "@/test/request";
import {
  authorizedDownload,
  authorizedRequest,
  getCurrentUser,
  requirePermission,
  requireUser,
} from "./dal";
import { ACCESS_COOKIE } from "./tokens";

vi.mock("next/headers", () => import("@/test/request").then((m) => m.nextHeaders));
vi.mock("@/i18n/navigation", () => import("@/test/request").then((m) => m.i18nNavigation));
vi.mock("next-intl/server", () => import("@/test/request").then((m) => m.intlServer));
// React `cache` ne mémorise qu'à l'intérieur d'un rendu serveur : hors de Next, chaque appel compte.
vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  cache: <T>(fn: T) => fn,
}));

let fetchMock: ReturnType<typeof stubFetch>;
const user = makeUser();

function signIn() {
  fakeRequest.cookies.set(ACCESS_COOKIE, "acces");
  fakeRequest.headers.set("x-forwarded-for", VISITOR_IP);
}

describe("DAL du back-office", () => {
  beforeEach(() => {
    fakeRequest.reset();
    fetchMock = stubFetch();
  });

  describe("getCurrentUser", () => {
    it("renvoie null sans cookie, sans appeler l'API", async () => {
      await expect(getCurrentUser()).resolves.toBeNull();
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("fait valider le jeton par /auth/me, avec l'IP du visiteur", async () => {
      signIn();
      fetchMock.mockResolvedValue(jsonResponse({ ...user, isActive: true }));

      await expect(getCurrentUser()).resolves.toEqual(user);
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe("http://localhost:8000/api/v1/auth/me");
      expect(init?.headers).toMatchObject({
        Authorization: "Bearer acces",
        "X-Forwarded-For": VISITOR_IP,
      });
    });

    it("renvoie null quand le backend refuse le jeton", async () => {
      signIn();
      fetchMock.mockResolvedValue(jsonResponse({}, 401));
      await expect(getCurrentUser()).resolves.toBeNull();
    });

    it("propage les autres erreurs (page d'erreur plutôt que déconnexion)", async () => {
      signIn();
      fetchMock.mockResolvedValue(jsonResponse({}, 503));
      await expect(getCurrentUser()).rejects.toMatchObject({ status: 503 });
    });
  });

  it("requireUser renvoie l'utilisateur, ou fait effacer la session refusée", async () => {
    await expect(requireUser()).rejects.toMatchObject({
      href: "/admin/connexion?session=expiree",
    });

    signIn();
    fetchMock.mockResolvedValueOnce(jsonResponse({}, 401));
    await expect(requireUser()).rejects.toMatchObject({
      href: "/admin/connexion?session=expiree",
    });

    fetchMock.mockReset();
    fetchMock.mockResolvedValue(jsonResponse(user));
    await expect(requireUser()).resolves.toEqual(user);
  });

  it("requirePermission renvoie l'utilisateur s'il a la permission, sinon null", async () => {
    await expect(requirePermission("events:read")).rejects.toMatchObject({
      href: "/admin/connexion?session=expiree",
    });

    signIn();
    const manager = makeUser({ permissions: ["events:read"] });
    fetchMock.mockImplementation(async () => jsonResponse(manager));
    await expect(requirePermission("events:read")).resolves.toEqual(manager);
    await expect(requirePermission("events:publish")).resolves.toBeNull();
  });

  describe("authorizedRequest", () => {
    it("lève une ApiError 401 sans session, sans appeler l'API", async () => {
      await expect(authorizedRequest("DELETE", "/v1/admin/events/1")).rejects.toMatchObject({
        name: "ApiError",
        status: 401,
        code: "authentification_requise",
      });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("ajoute le jeton et l'IP, avec ou sans schéma", async () => {
      signIn();
      fetchMock.mockResolvedValueOnce(jsonResponse({ id: "e1" }));
      await expect(
        authorizedRequest("POST", "/v1/admin/events/e1/publish", {
          schema: z.object({ id: z.string() }),
        }),
      ).resolves.toEqual({ id: "e1" });

      fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));
      await expect(authorizedRequest("DELETE", "/v1/admin/events/e1")).resolves.toBeUndefined();

      for (const [, init] of fetchMock.mock.calls) {
        expect(init?.headers).toMatchObject({ Authorization: "Bearer acces" });
      }
    });
  });

  describe("authorizedDownload", () => {
    it("télécharge le fichier avec le jeton et l'IP", async () => {
      signIn();
      fetchMock.mockResolvedValueOnce(
        new Response("Nom;E-mail\nCamara;awa@example.org", {
          headers: {
            "Content-Type": "text/csv; charset=utf-8",
            "Content-Disposition": 'attachment; filename="adhesions-2026-12-24.csv"',
          },
        }),
      );

      await expect(authorizedDownload("/v1/admin/membership-requests/export")).resolves.toEqual({
        filename: "adhesions-2026-12-24.csv",
        contentType: "text/csv; charset=utf-8",
        content: "Nom;E-mail\nCamara;awa@example.org",
      });
      const [url, init] = fetchMock.mock.calls[0];
      expect(url).toBe("http://localhost:8000/api/v1/admin/membership-requests/export");
      expect(init?.headers).toEqual({
        Authorization: "Bearer acces",
        "X-Forwarded-For": VISITOR_IP,
      });
    });

    it("donne un nom par défaut, et lève les erreurs de l'API ou de la session", async () => {
      await expect(authorizedDownload("/v1/x")).rejects.toMatchObject({ status: 401 });

      signIn();
      fetchMock.mockResolvedValueOnce(new Response("a;b"));
      await expect(authorizedDownload("/v1/x")).resolves.toMatchObject({
        filename: "export.csv",
        contentType: "text/plain;charset=UTF-8",
      });
      fetchMock.mockResolvedValueOnce(
        jsonResponse({ error: { code: "acces_refuse", message: "Refusé." } }, 403),
      );
      await expect(authorizedDownload("/v1/x")).rejects.toMatchObject({ status: 403 });
      fetchMock.mockRejectedValueOnce(new TypeError("réseau"));
      await expect(authorizedDownload("/v1/x")).rejects.toMatchObject({ name: "ApiError" });
    });
  });
});

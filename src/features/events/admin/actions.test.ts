import { updateTag } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getCurrentUser } from "@/core/auth/dal";
import { ACCESS_COOKIE } from "@/core/auth/tokens";
import type { Permission } from "@/core/auth/user";
import { stubFetch } from "@/test/api";
import { makeUser } from "@/test/auth";
import { jsonResponse, makeEventAdminPayload } from "@/test/factories";
import { fakeRequest } from "@/test/request";
import {
  changeEventStatusAction,
  createEventAction,
  deleteEventAction,
  updateEventAction,
} from "./actions";
import type { StatusAction } from "@/core/admin/content/status";
import { toEventFormValues, type EventFormValues } from "./schema";

vi.mock("next/headers", () => import("@/test/request").then((m) => m.nextHeaders));
vi.mock("@/i18n/navigation", () => import("@/test/request").then((m) => m.i18nNavigation));
vi.mock("next-intl/server", () => import("@/test/request").then((m) => m.intlServer));
vi.mock("next/cache", () => ({ updateTag: vi.fn() }));
vi.mock("@/core/auth/dal", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/core/auth/dal")>()),
  getCurrentUser: vi.fn(),
}));

const API = "http://localhost:8000/api/v1/admin/events";
const STATE = {};
const FORBIDDEN = { ok: false, message: "Votre compte n'a pas le droit de faire cette action." };
// Le Gestionnaire lit les événements sans pouvoir les modifier.
const MANAGER: Permission[] = ["dashboard:read", "events:read"];

let fetchMock: ReturnType<typeof stubFetch>;

function signIn(permissions = makeUser().permissions) {
  vi.mocked(getCurrentUser).mockResolvedValue(makeUser({ permissions }));
}

function values(overrides: Partial<EventFormValues> = {}): EventFormValues {
  return {
    ...toEventFormValues(),
    title: "Atelier IA",
    category: "Atelier",
    startsAt: "2026-12-05T09:30",
    location: "Conakry",
    ...overrides,
  };
}

function lastRequest() {
  const [url, init] = fetchMock.mock.calls[0];
  return {
    url,
    method: init?.method,
    body: init?.body ? JSON.parse(String(init.body)) : undefined,
  };
}

describe("actions des événements", () => {
  beforeEach(() => {
    fakeRequest.reset();
    fakeRequest.cookies.set(ACCESS_COOKIE, "acces");
    fetchMock = stubFetch();
    vi.mocked(updateTag).mockClear();
    signIn();
  });

  describe("createEventAction", () => {
    it("crée le brouillon, rafraîchit le site et ouvre sa page", async () => {
      fetchMock.mockResolvedValue(jsonResponse(makeEventAdminPayload({ id: "evt-9" }), 201));

      await expect(createEventAction("fr", STATE, values())).rejects.toMatchObject({
        href: "/admin/evenements/evt-9",
      });
      expect(lastRequest()).toMatchObject({
        url: API,
        method: "POST",
        body: { title: "Atelier IA", format: "Présentiel", startsAt: "2026-12-05T09:30:00Z" },
      });
      expect(updateTag).toHaveBeenCalledWith("events");
    });

    it("revalide le formulaire et renvoie les erreurs traduites, sans appeler l'API", async () => {
      // Un client qui contourne le formulaire peut envoyer n'importe quoi.
      const invalid = {
        ...values({ title: "", category: "" }),
        format: "x",
      } as unknown as EventFormValues;

      await expect(createEventAction("fr", STATE, invalid)).resolves.toEqual({
        ok: false,
        message: "Certains champs sont à corriger.",
        fieldErrors: {
          title: "Le titre doit faire entre 3 et 160 caractères.",
          category: "Ce champ est obligatoire.",
          format: "Valeur invalide.",
        },
      });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("renvoie les erreurs du backend sous les champs", async () => {
      const message = "L'événement est incohérent.";
      const fields = { startsAt: "Date improbable." };
      fetchMock.mockResolvedValue(
        jsonResponse({ error: { code: "donnees_invalides", message, details: { fields } } }, 422),
      );

      await expect(createEventAction("fr", STATE, values())).resolves.toEqual({
        ok: false,
        message,
        fieldErrors: fields,
      });
      expect(updateTag).not.toHaveBeenCalled();
    });

    it("refuse sans le droit d'écrire", async () => {
      signIn(MANAGER);
      await expect(createEventAction("fr", STATE, values())).resolves.toEqual(FORBIDDEN);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });

  describe("updateEventAction", () => {
    it("n'envoie que les champs modifiés", async () => {
      fetchMock.mockResolvedValue(jsonResponse(makeEventAdminPayload({ id: "evt-1" })));
      const form = { values: values({ summary: "Nouveau résumé" }), dirty: ["summary"] };

      await expect(updateEventAction("fr", "evt-1", STATE, form)).resolves.toEqual({
        ok: true,
        message: "Modifications enregistrées.",
      });
      expect(lastRequest()).toEqual({
        url: `${API}/evt-1`,
        method: "PATCH",
        body: { summary: "Nouveau résumé" },
      });
      expect(updateTag).toHaveBeenCalledWith("events");
    });

    it("n'appelle pas l'API sans modification", async () => {
      const unchanged = { ok: true, message: "Aucune modification à enregistrer." };
      const garbage = "summary" as unknown as string[];

      await expect(
        updateEventAction("fr", "evt-1", STATE, { values: values(), dirty: [] }),
      ).resolves.toEqual(unchanged);
      await expect(
        updateEventAction("fr", "evt-1", STATE, { values: values(), dirty: garbage }),
      ).resolves.toEqual(unchanged);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("revalide le formulaire", async () => {
      const form = { values: values({ endsAt: "2026-12-05T08:00" }), dirty: ["endsAt"] };

      await expect(updateEventAction("fr", "evt-1", STATE, form)).resolves.toMatchObject({
        ok: false,
        fieldErrors: { endsAt: "La fin doit être postérieure au début." },
      });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("refuse sans le droit d'écrire", async () => {
      signIn(MANAGER);
      const form = { values: values(), dirty: ["title"] };
      await expect(updateEventAction("fr", "evt-1", STATE, form)).resolves.toEqual(FORBIDDEN);
    });
  });

  describe("changeEventStatusAction", () => {
    it.each([
      ["publish", "Publié", "Événement publié : il est en ligne."],
      ["unpublish", "Dépublié", "Événement dépublié : il n'est plus sur le site."],
      ["archive", "Archivé", "Événement archivé."],
      ["restore", "Brouillon", "Événement remis en brouillon."],
    ] as const)("%s", async (action, status, message) => {
      fetchMock.mockResolvedValue(jsonResponse(makeEventAdminPayload({ status })));

      await expect(changeEventStatusAction("fr", "evt-1", action)).resolves.toEqual({
        ok: true,
        message,
      });
      expect(lastRequest()).toMatchObject({ url: `${API}/evt-1/${action}`, method: "POST" });
      expect(updateTag).toHaveBeenCalledWith("events");
    });

    it("refuse une action inconnue, sans appeler l'API", async () => {
      const action = "delete" as StatusAction;

      await expect(changeEventStatusAction("fr", "evt-1", action)).resolves.toEqual({
        ok: false,
        message: "L'action n'a pas abouti. Réessayez dans un instant.",
      });
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("refuse sans le droit de publier", async () => {
      signIn(["events:read", "events:write"]);
      await expect(changeEventStatusAction("fr", "evt-1", "publish")).resolves.toEqual(FORBIDDEN);
    });
  });

  describe("deleteEventAction", () => {
    it("supprime le brouillon et revient à la liste", async () => {
      fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

      await expect(deleteEventAction("fr", "evt-1")).rejects.toMatchObject({
        href: "/admin/evenements",
      });
      expect(lastRequest()).toMatchObject({ url: `${API}/evt-1`, method: "DELETE" });
      expect(updateTag).toHaveBeenCalledWith("events");
    });

    it("affiche le refus du backend pour un événement déjà publié", async () => {
      const message = "Un événement déjà publié ne se supprime pas : archivez-le.";
      fetchMock.mockResolvedValue(jsonResponse({ error: { code: "conflit", message } }, 409));

      await expect(deleteEventAction("fr", "evt-1")).resolves.toEqual({
        ok: false,
        message,
        fieldErrors: {},
      });
    });

    it("refuse sans le droit d'écrire", async () => {
      signIn(MANAGER);
      await expect(deleteEventAction("fr", "evt-1")).resolves.toEqual(FORBIDDEN);
    });
  });
});

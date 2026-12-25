import { beforeEach, describe, expect, it, vi } from "vitest";
import { toProcessingValues } from "@/core/admin/request/processing";
import { getCurrentUser } from "@/core/auth/dal";
import { ACCESS_COOKIE } from "@/core/auth/tokens";
import type { Permission } from "@/core/auth/user";
import { stubFetch } from "@/test/api";
import { makeUser } from "@/test/auth";
import { jsonResponse, makeContactMessagePayload } from "@/test/factories";
import { fakeRequest } from "@/test/request";
import { contactMessageSchema } from "../schema";
import { updateMessageAction } from "./actions";
import { getContactMessage, listContactMessages } from "./api";
import { adminMessagesHref, keptParams, parseAdminMessagesQuery } from "./query";

vi.mock("next/headers", () => import("@/test/request").then((m) => m.nextHeaders));
vi.mock("@/i18n/navigation", () => import("@/test/request").then((m) => m.i18nNavigation));
vi.mock("next-intl/server", () => import("@/test/request").then((m) => m.intlServer));
vi.mock("@/core/auth/dal", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/core/auth/dal")>()),
  getCurrentUser: vi.fn(),
}));

const API = "http://localhost:8000/api/v1/admin/contact-messages";
let fetchMock: ReturnType<typeof stubFetch>;
const signIn = (permissions: Permission[]) =>
  vi.mocked(getCurrentUser).mockResolvedValue(makeUser({ permissions }));

describe("messages du back-office", () => {
  beforeEach(() => {
    fakeRequest.reset();
    fakeRequest.cookies.set(ACCESS_COOKIE, "acces");
    fetchMock = stubFetch();
    signIn(["contact:read", "contact:manage"]);
  });

  it("liste une page filtrée, avec les libellés du backend", async () => {
    fetchMock.mockImplementation(async () =>
      jsonResponse({ items: [makeContactMessagePayload()], total: 1, offset: 0, limit: 20 }),
    );

    const page = await listContactMessages({ q: "bah", kind: "partnership", status: "inProgress" });
    expect(page.items[0]).toMatchObject({ kind: "contact", status: "new" });
    expect(fetchMock.mock.calls[0][0]).toBe(
      `${API}?offset=0&limit=20&q=bah&kind=Partenariat&status=En+cours`,
    );
    await listContactMessages();
    expect(fetchMock.mock.calls[1][0]).toBe(`${API}?offset=0&limit=20`);
  });

  it("renvoie un message, null s'il est inconnu, et propage les pannes", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(makeContactMessagePayload({ id: "msg-1" })));
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ error: { code: "introuvable", message: "Introuvable." } }, 404),
    );
    fetchMock.mockResolvedValueOnce(jsonResponse({ error: { code: "x", message: "Panne." } }, 500));

    await expect(getContactMessage("msg-1")).resolves.toMatchObject({ id: "msg-1" });
    await expect(getContactMessage("inconnu")).resolves.toBeNull();
    await expect(getContactMessage("msg-1")).rejects.toMatchObject({ status: 500 });
  });

  it("enregistre le traitement, et le refuse sans contact:manage", async () => {
    fetchMock.mockResolvedValue(jsonResponse(makeContactMessagePayload({ status: "Traité" })));
    const message = contactMessageSchema.parse(makeContactMessagePayload());
    const values = { ...toProcessingValues(message), status: "done" };

    await expect(
      updateMessageAction("fr", "msg-1", { values, dirty: ["status"] }),
    ).resolves.toEqual({ ok: true, message: "Modifications enregistrées." });
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({ status: "Traité" });

    signIn(["contact:read"]);
    await expect(
      updateMessageAction("fr", "msg-1", { values, dirty: ["status"] }),
    ).resolves.toEqual({
      ok: false,
      message: "Votre compte n'a pas le droit de faire cette action.",
    });
  });

  it("lit et écrit les filtres de l'URL", () => {
    const query = parseAdminMessagesQuery({ type: "partenariat", statut: "en-cours", q: "orange" });
    expect(query).toEqual({ kind: "partnership", status: "inProgress", q: "orange", page: 1 });
    expect(adminMessagesHref({ ...query, page: 2 })).toBe(
      "/admin/messages?type=partenariat&statut=en-cours&q=orange&page=2",
    );
    expect(keptParams(query)).toEqual({ type: "partenariat", statut: "en-cours" });
    expect(keptParams(parseAdminMessagesQuery({ type: "x" }))).toEqual({
      type: undefined,
      statut: undefined,
    });
    expect(adminMessagesHref()).toBe("/admin/messages");
  });
});

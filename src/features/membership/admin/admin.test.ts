import { updateTag } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getCurrentUser } from "@/core/auth/dal";
import { ACCESS_COOKIE } from "@/core/auth/tokens";
import type { Permission } from "@/core/auth/user";
import { stubFetch } from "@/test/api";
import { makeUser } from "@/test/auth";
import { jsonResponse, makeMembershipPayload } from "@/test/factories";
import { fakeRequest } from "@/test/request";
import { membershipRequestSchema } from "../schema";
import { updateMembershipAction } from "./actions";
import { getMembershipRequest, listMembershipRequests } from "./api";
import { adminMembershipHref, membershipExportHref, parseAdminMembershipQuery } from "./query";
import { toProcessingValues as toMembershipUpdateValues } from "@/core/admin/request/processing";

vi.mock("next/headers", () => import("@/test/request").then((m) => m.nextHeaders));
vi.mock("@/i18n/navigation", () => import("@/test/request").then((m) => m.i18nNavigation));
vi.mock("next-intl/server", () => import("@/test/request").then((m) => m.intlServer));
vi.mock("next/cache", () => ({ updateTag: vi.fn() }));
vi.mock("@/core/auth/dal", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/core/auth/dal")>()),
  getCurrentUser: vi.fn(),
}));

const API = "http://localhost:8000/api/v1/admin/membership-requests";
const MANAGER: Permission[] = ["membership:read", "membership:manage"];
let fetchMock: ReturnType<typeof stubFetch>;

function signIn(permissions: Permission[] = MANAGER) {
  vi.mocked(getCurrentUser).mockResolvedValue(makeUser({ permissions }));
}

describe("adhésions du back-office", () => {
  beforeEach(() => {
    fakeRequest.reset();
    fakeRequest.cookies.set(ACCESS_COOKIE, "acces");
    fetchMock = stubFetch();
    vi.mocked(updateTag).mockClear();
    signIn();
  });

  it("liste une page filtrée, avec le libellé du statut", async () => {
    fetchMock.mockImplementation(async () =>
      jsonResponse({ items: [makeMembershipPayload()], total: 1, offset: 0, limit: 20 }),
    );

    const page = await listMembershipRequests({ q: "awa", status: "accepted", page: 1 });
    expect(page.items[0]).toMatchObject({ status: "new", firstName: "Awa" });
    expect(fetchMock.mock.calls[0][0]).toBe(`${API}?offset=0&limit=20&q=awa&status=Accept%C3%A9e`);
    await listMembershipRequests();
    expect(fetchMock.mock.calls[1][0]).toBe(`${API}?offset=0&limit=20`);
  });

  it("renvoie une demande, null si elle est inconnue, et propage les pannes", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(makeMembershipPayload({ id: "adh-1" })));
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ error: { code: "introuvable", message: "Introuvable." } }, 404),
    );
    fetchMock.mockResolvedValueOnce(jsonResponse({ error: { code: "x", message: "Panne." } }, 500));

    await expect(getMembershipRequest("adh-1")).resolves.toMatchObject({ id: "adh-1" });
    await expect(getMembershipRequest("inconnue")).resolves.toBeNull();
    await expect(getMembershipRequest("adh-1")).rejects.toMatchObject({ status: 500 });
  });

  it("enregistre le nouveau statut en libellé, et seulement ce qui a changé", async () => {
    fetchMock.mockResolvedValue(jsonResponse(makeMembershipPayload({ status: "Acceptée" })));
    const request = membershipRequestSchema.parse(makeMembershipPayload());
    const values = { ...toMembershipUpdateValues(request), status: "accepted" as const };

    await expect(
      updateMembershipAction("fr", "adh-1", { values, dirty: ["status"] }),
    ).resolves.toEqual({ ok: true, message: "Modifications enregistrées." });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(`${API}/adh-1`);
    expect(init?.method).toBe("PATCH");
    expect(JSON.parse(String(init?.body))).toEqual({ status: "Acceptée" });

    await expect(updateMembershipAction("fr", "adh-1", { values, dirty: [] })).resolves.toEqual({
      ok: true,
      message: "Aucune modification à enregistrer.",
    });
    await expect(
      updateMembershipAction("fr", "adh-1", {
        values: { ...values, internalNote: "a".repeat(1001) },
        dirty: ["internalNote"],
      }),
    ).resolves.toMatchObject({
      fieldErrors: { internalNote: "La note fait 1 000 caractères au plus." },
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("refuse le traitement sans membership:manage", async () => {
    signIn(["membership:read"]);
    const request = membershipRequestSchema.parse(makeMembershipPayload());
    await expect(
      updateMembershipAction("fr", "adh-1", {
        values: toMembershipUpdateValues(request),
        dirty: ["status"],
      }),
    ).resolves.toEqual({
      ok: false,
      message: "Votre compte n'a pas le droit de faire cette action.",
    });
  });

  it("lit et écrit les filtres de l'URL", () => {
    const query = parseAdminMembershipQuery({ statut: "refusee", q: " diallo ", page: "2" });
    expect(query).toEqual({ status: "rejected", q: "diallo", page: 2 });
    expect(adminMembershipHref(query)).toBe("/admin/adhesions?statut=refusee&q=diallo&page=2");
    expect(adminMembershipHref()).toBe("/admin/adhesions");
    expect(parseAdminMembershipQuery({ statut: "x" }).status).toBeUndefined();
    expect(membershipExportHref("new")).toBe("/admin/adhesions/export?statut=nouvelle");
    expect(membershipExportHref()).toBe("/admin/adhesions/export");
  });
});

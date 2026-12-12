import { refresh, updateTag } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { mockSiteSettings } from "@/core/site/mock";
import { getCurrentUser } from "@/core/auth/dal";
import { ACCESS_COOKIE } from "@/core/auth/tokens";
import { requestOf, stubFetch } from "@/test/api";
import { makeUser } from "@/test/auth";
import { jsonResponse } from "@/test/factories";
import { fakeRequest } from "@/test/request";
import {
  createTeamMemberAction,
  deleteKeyFigureAction,
  deleteTeamMemberAction,
  saveKeyFigureAction,
  updateAboutSectionAction,
  updateSettingsAction,
  updateTeamMemberAction,
} from "./actions";
import { toSettingsFormValues, toTeamMemberFormValues } from "./schema";

vi.mock("next/headers", () => import("@/test/request").then((m) => m.nextHeaders));
vi.mock("@/i18n/navigation", () => import("@/test/request").then((m) => m.i18nNavigation));
vi.mock("next-intl/server", () => import("@/test/request").then((m) => m.intlServer));
vi.mock("next/cache", () => ({ updateTag: vi.fn(), refresh: vi.fn() }));
vi.mock("@/core/auth/dal", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/core/auth/dal")>()),
  getCurrentUser: vi.fn(),
}));

const API = "http://localhost:8000/api/v1/admin";
const SAVED = { ok: true, message: "Modifications enregistrées." };
const FORBIDDEN = { ok: false, message: "Votre compte n'a pas le droit de faire cette action." };
const EDITOR = makeUser({ permissions: ["dashboard:read", "site:manage"] });
let fetchMock: ReturnType<typeof stubFetch>;

const call = () => requestOf(fetchMock);

const member = () => ({
  ...toTeamMemberFormValues(),
  fullName: "Awa Camara",
  positionTitle: "Responsable du pôle Formation",
});

describe("actions du back-office À propos et site", () => {
  beforeEach(() => {
    fakeRequest.reset();
    fakeRequest.cookies.set(ACCESS_COOKIE, "acces");
    fetchMock = stubFetch();
    fetchMock.mockImplementation(async () => jsonResponse({}));
    vi.mocked(updateTag).mockClear();
    vi.mocked(refresh).mockClear();
    vi.mocked(getCurrentUser).mockResolvedValue(EDITOR);
  });

  it("enregistre les paramètres et vide le cache du pied de page", async () => {
    fetchMock.mockImplementation(async () => jsonResponse(mockSiteSettings));
    const values = { ...toSettingsFormValues(mockSiteSettings), contactPhone: "+224 620 12 34 56" };

    await expect(updateSettingsAction("fr", { values })).resolves.toEqual(SAVED);
    expect(call()).toMatchObject({
      url: `${API}/site/settings`,
      method: "PATCH",
      body: { contactPhone: "+224 620 12 34 56", address: "Conakry, Guinée" },
    });
    expect(updateTag).toHaveBeenCalledWith("site-settings");
  });

  it("revalide les paramètres côté serveur, messages traduits", async () => {
    const values = { ...toSettingsFormValues(mockSiteSettings), contactEmail: "x" };

    await expect(updateSettingsAction("fr", { values })).resolves.toEqual({
      ok: false,
      message: "Certains champs sont à corriger.",
      fieldErrors: { contactEmail: "Saisissez une adresse e-mail valide." },
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("enregistre une section et vide le cache d'À propos", async () => {
    const values = { key: "vision" as const, title: "Notre vision", content: "<p>Texte</p>" };

    await expect(updateAboutSectionAction("fr", { values })).resolves.toEqual(SAVED);
    expect(call()).toEqual({
      url: `${API}/about-sections/vision`,
      method: "PATCH",
      body: { title: "Notre vision", content: "<p>Texte</p>" },
    });
    expect(updateTag).toHaveBeenCalledWith("about");
  });

  it("crée un membre puis revient à la liste ; le modifie ; le supprime", async () => {
    fetchMock.mockImplementation(async () =>
      jsonResponse({
        id: "m1",
        fullName: "Awa Camara",
        positionTitle: "Responsable",
        team: null,
        photoUrl: null,
        shortBio: null,
        linkedinUrl: null,
        position: 0,
        isVisible: true,
      }),
    );
    await expect(createTeamMemberAction("fr", { values: member() })).rejects.toMatchObject({
      href: "/admin/equipe",
    });
    expect(call()).toMatchObject({
      url: `${API}/team`,
      method: "POST",
      body: { fullName: "Awa Camara", team: null },
    });

    fetchMock.mockClear();
    await expect(updateTeamMemberAction("fr", "m1", { values: member() })).resolves.toEqual(SAVED);
    expect(call()).toMatchObject({ url: `${API}/team/m1`, method: "PATCH" });

    fetchMock.mockClear();
    await expect(deleteTeamMemberAction("fr", "m1")).rejects.toMatchObject({
      href: "/admin/equipe",
    });
    expect(call()).toMatchObject({ url: `${API}/team/m1`, method: "DELETE" });
    expect(updateTag).toHaveBeenCalledWith("about");
  });

  it("refuse un membre invalide sans appeler l'API", async () => {
    await expect(
      createTeamMemberAction("fr", { values: { ...member(), fullName: "" } }),
    ).resolves.toMatchObject({ ok: false, fieldErrors: { fullName: "Ce champ est obligatoire." } });
    await expect(
      updateTeamMemberAction("fr", "m1", { values: { ...member(), linkedinUrl: "linkedin" } }),
    ).resolves.toMatchObject({ ok: false });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("crée ou modifie un chiffre clé, puis relit la page", async () => {
    const values = { label: "Membres", value: "1 240", position: "0" };

    await expect(saveKeyFigureAction("fr", null, { values })).resolves.toEqual(SAVED);
    expect(call()).toEqual({
      url: `${API}/key-figures`,
      method: "POST",
      body: { label: "Membres", value: "1 240", position: 0 },
    });

    fetchMock.mockClear();
    await saveKeyFigureAction("fr", 3, { values });
    expect(call()).toMatchObject({ url: `${API}/key-figures/3`, method: "PUT" });
    expect(updateTag).toHaveBeenCalledWith("key-figures");
    expect(refresh).toHaveBeenCalled();

    await expect(
      saveKeyFigureAction("fr", 3, { values: { ...values, label: "" } }),
    ).resolves.toMatchObject({
      ok: false,
    });
  });

  it("supprime un chiffre clé", async () => {
    await expect(deleteKeyFigureAction("fr", 3)).resolves.toEqual({
      ok: true,
      message: "Suppression enregistrée.",
    });
    expect(call()).toMatchObject({ url: `${API}/key-figures/3`, method: "DELETE" });
  });

  it("refuse tout sans « site:manage »", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(makeUser({ permissions: ["dashboard:read"] }));

    await expect(deleteKeyFigureAction("fr", 3)).resolves.toEqual(FORBIDDEN);
    await expect(
      updateAboutSectionAction("fr", { values: { key: "vision", title: "Vision", content: "" } }),
    ).resolves.toEqual(FORBIDDEN);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

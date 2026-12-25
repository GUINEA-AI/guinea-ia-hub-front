import { beforeEach, describe, expect, it, vi } from "vitest";
import { ACCESS_COOKIE } from "@/core/auth/tokens";
import { requestOf, stubFetch } from "@/test/api";
import { jsonResponse } from "@/test/factories";
import { fakeRequest } from "@/test/request";
import {
  createKeyFigure,
  createTeamMember,
  deleteKeyFigure,
  deleteTeamMember,
  getAboutSections,
  getSettings,
  getTeamMember,
  listKeyFigures,
  listTeam,
  updateAboutSection,
  updateKeyFigure,
  updateSettings,
  updateTeamMember,
} from "./api";

vi.mock("next/headers", () => import("@/test/request").then((m) => m.nextHeaders));

const API = "http://localhost:8000/api/v1";
let fetchMock: ReturnType<typeof stubFetch>;

const member = (id: string, position: number) => ({
  id,
  fullName: id,
  positionTitle: "Responsable",
  team: null,
  photoUrl: null,
  shortBio: null,
  linkedinUrl: null,
  position,
  isVisible: true,
});
const settings = {
  slogan: "Guinea IA",
  shortPresentation: "",
  contactEmail: "contact@guinea-ia.org",
  contactPhone: null,
  address: null,
  socialLinks: {},
};

const call = (index = 0) => requestOf(fetchMock, index);

describe("API du back-office À propos et site", () => {
  beforeEach(() => {
    fakeRequest.reset();
    fakeRequest.cookies.set(ACCESS_COOKIE, "acces");
    fetchMock = stubFetch();
  });

  it("lit et modifie les paramètres", async () => {
    fetchMock.mockImplementation(async () => jsonResponse(settings));

    await getSettings();
    await updateSettings({
      ...settings,
      socialLinks: { facebook: null, linkedin: null, whatsapp: null, x: null, youtube: null },
    });

    expect(call(0)).toMatchObject({ url: `${API}/site/settings`, method: "GET" });
    expect(call(1)).toMatchObject({ url: `${API}/admin/site/settings`, method: "PATCH" });
    expect(fetchMock.mock.calls[1][1]?.headers).toMatchObject({ Authorization: "Bearer acces" });
  });

  it("lit les sections dans l'ordre et en modifie une", async () => {
    const section = (key: string, position: number) => ({ key, title: key, content: "", position });
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ sections: [section("mission", 2), section("vision", 1)], team: [] }),
    );
    fetchMock.mockResolvedValueOnce(jsonResponse({ ...section("vision", 1) }));

    expect((await getAboutSections()).map((s) => s.key)).toEqual(["vision", "mission"]);
    await updateAboutSection("vision", { title: "Vision", content: "<p>Texte</p>" });
    expect(call(1)).toEqual({
      url: `${API}/admin/about-sections/vision`,
      method: "PATCH",
      body: { title: "Vision", content: "<p>Texte</p>" },
    });
  });

  it("gère l'équipe : liste triée, un membre, création, modification, suppression", async () => {
    fetchMock.mockImplementation(async () => jsonResponse([member("b", 1), member("a", 0)]));
    expect((await listTeam()).map((m) => m.id)).toEqual(["a", "b"]);
    await expect(getTeamMember("b")).resolves.toMatchObject({ id: "b" });
    await expect(getTeamMember("inconnu")).resolves.toBeNull();

    fetchMock.mockReset();
    fetchMock.mockImplementation(async () => jsonResponse(member("c", 2)));
    const input = {
      fullName: "C",
      positionTitle: "R",
      team: null,
      photoUrl: null,
      shortBio: null,
      linkedinUrl: null,
      position: 2,
      isVisible: true,
    };
    await createTeamMember(input);
    await updateTeamMember("c/d", input);
    await deleteTeamMember("c");
    expect([call(0), call(1), call(2)].map(({ url, method }) => `${method} ${url}`)).toEqual([
      `POST ${API}/admin/team`,
      `PATCH ${API}/admin/team/c%2Fd`,
      `DELETE ${API}/admin/team/c`,
    ]);
  });

  it("gère les chiffres clés", async () => {
    fetchMock.mockImplementation(async () =>
      jsonResponse([
        { id: 2, label: "Régions", value: "8", position: 1 },
        { id: 1, label: "Membres", value: "1 240", position: 0 },
      ]),
    );
    expect((await listKeyFigures()).map((f) => f.id)).toEqual([1, 2]);

    fetchMock.mockReset();
    fetchMock.mockImplementation(async () =>
      jsonResponse({ id: 3, label: "x", value: "y", position: 0 }),
    );
    const input = { label: "Projets", value: "12", position: 2 };
    await createKeyFigure(input);
    await updateKeyFigure(3, input);
    await deleteKeyFigure(3);
    expect([call(0), call(1), call(2)].map(({ url, method }) => `${method} ${url}`)).toEqual([
      `POST ${API}/admin/key-figures`,
      `PUT ${API}/admin/key-figures/3`,
      `DELETE ${API}/admin/key-figures/3`,
    ]);
  });
});

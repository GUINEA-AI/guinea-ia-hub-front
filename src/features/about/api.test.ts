import { beforeEach, describe, expect, it, vi } from "vitest";
import { stubFetch } from "@/test/api";
import { jsonResponse } from "@/test/factories";
import { isMockMode, mockMode } from "@/test/mock-mode";
import { getAboutPage } from "./api";
import { mockAboutPage } from "./mock";

vi.mock("@/core/api/source", () => import("@/test/mock-mode"));

const section = (key: string, position: number) => ({ key, title: key, content: "", position });
const member = (id: string, position: number) => ({
  id,
  fullName: id,
  positionTitle: "Responsable",
  position,
});

describe("getAboutPage", () => {
  beforeEach(() => {
    mockMode.enabled = false;
  });

  it("renvoie la page simulée en mode données simulées", async () => {
    mockMode.enabled = true;

    const page = await getAboutPage();
    expect(page.sections.map((s) => s.key)).toEqual(mockAboutPage.sections.map((s) => s.key));
    expect(isMockMode).toHaveBeenCalledWith("about");
  });

  it("lit l'API et trie sections et équipe par position", async () => {
    const fetchMock = stubFetch();
    fetchMock.mockResolvedValue(
      jsonResponse({
        sections: [section("mission", 2), section("vision", 1)],
        team: [
          {
            ...member("b", 1),
            team: null,
            photoUrl: "/media/b.webp",
            linkedinUrl: null,
            shortBio: null,
          },
          {
            ...member("a", 0),
            team: "Formation",
            photoUrl: null,
            linkedinUrl: null,
            shortBio: null,
          },
        ],
      }),
    );

    const page = await getAboutPage();
    expect(fetchMock.mock.calls[0][0]).toBe("http://localhost:8000/api/v1/about");
    expect(page.sections.map((s) => s.key)).toEqual(["vision", "mission"]);
    expect(page.team.map((m) => m.id)).toEqual(["a", "b"]);
    expect(page.team[1].photoUrl).toBe("http://localhost:8000/media/b.webp");
  });
});

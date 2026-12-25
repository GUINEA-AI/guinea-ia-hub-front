import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/core/api/client";
import { getCurrentUser } from "@/core/auth/dal";
import { makeUser } from "@/test/auth";
import { csvExport } from "./export-route";

vi.mock("@/core/auth/dal", () => ({ getCurrentUser: vi.fn() }));

const download = vi.fn();
const PERMISSIONS = ["registrations:read", "personal-data:export"] as const;
const EXPORTER = makeUser({ permissions: [...PERMISSIONS] });
const run = () => csvExport(PERMISSIONS, download);

describe("csvExport", () => {
  beforeEach(() => vi.resetAllMocks());

  it("renvoie le fichier du backend", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(EXPORTER);
    download.mockResolvedValue({
      filename: "inscrits.csv",
      contentType: "text/csv; charset=utf-8",
      content: "Nom\nCamara",
    });

    const response = await run();
    expect(response.headers.get("Content-Disposition")).toBe('attachment; filename="inscrits.csv"');
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    await expect(response.text()).resolves.toBe("Nom\nCamara");
  });

  it("refuse sans session ou sans toutes les permissions", async () => {
    expect((await run()).status).toBe(401);
    vi.mocked(getCurrentUser).mockResolvedValue(makeUser({ permissions: ["registrations:read"] }));
    expect((await run()).status).toBe(403);
    expect(download).not.toHaveBeenCalled();
  });

  it("transmet le refus du backend et laisse remonter les autres erreurs", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(EXPORTER);
    download.mockRejectedValueOnce(new ApiError("Refusé.", 403, { code: "acces_refuse" }));
    const refused = await run();
    expect(refused.status).toBe(403);
    await expect(refused.text()).resolves.toBe("Refusé.");

    download.mockRejectedValueOnce(new ApiError("Injoignable"));
    expect((await run()).status).toBe(502);

    download.mockRejectedValueOnce(new RangeError("bogue"));
    await expect(run()).rejects.toBeInstanceOf(RangeError);
  });
});

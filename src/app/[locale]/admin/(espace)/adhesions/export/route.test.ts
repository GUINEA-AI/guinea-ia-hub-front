import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/core/api/client";
import { getCurrentUser } from "@/core/auth/dal";
import { makeUser } from "@/test/auth";
import { exportMembershipRequests } from "@/features/membership/admin/api";
import { GET } from "./route";

vi.mock("@/core/auth/dal", () => ({ getCurrentUser: vi.fn() }));
vi.mock("@/features/membership/admin/api", () => ({ exportMembershipRequests: vi.fn() }));

const EXPORTER = makeUser({ permissions: ["membership:read", "personal-data:export"] });
const get = (search = "") =>
  GET(new Request(`http://localhost/fr/admin/adhesions/export${search}`));

describe("export CSV des adhésions", () => {
  beforeEach(() => vi.resetAllMocks());

  it("renvoie le fichier du backend, filtré par statut", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(EXPORTER);
    vi.mocked(exportMembershipRequests).mockResolvedValue({
      filename: "adhesions.csv",
      contentType: "text/csv; charset=utf-8",
      content: "Nom\nCamara",
    });

    const response = await get("?statut=acceptee");
    expect(exportMembershipRequests).toHaveBeenCalledWith("accepted");
    expect(response.headers.get("Content-Disposition")).toBe(
      'attachment; filename="adhesions.csv"',
    );
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    await expect(response.text()).resolves.toBe("Nom\nCamara");

    await get("?statut=inconnu");
    expect(exportMembershipRequests).toHaveBeenLastCalledWith(undefined);
  });

  it("refuse sans session ou sans le droit d'exporter", async () => {
    expect((await get()).status).toBe(401);
    vi.mocked(getCurrentUser).mockResolvedValue(makeUser({ permissions: ["membership:read"] }));
    expect((await get()).status).toBe(403);
    expect(exportMembershipRequests).not.toHaveBeenCalled();
  });

  it("transmet le refus du backend et laisse remonter les autres erreurs", async () => {
    vi.mocked(getCurrentUser).mockResolvedValue(EXPORTER);
    vi.mocked(exportMembershipRequests).mockRejectedValueOnce(
      new ApiError("Refusé.", 403, { code: "acces_refuse" }),
    );
    const refused = await get();
    expect(refused.status).toBe(403);
    await expect(refused.text()).resolves.toBe("Refusé.");

    vi.mocked(exportMembershipRequests).mockRejectedValueOnce(new ApiError("Injoignable"));
    expect((await get()).status).toBe(502);

    vi.mocked(exportMembershipRequests).mockRejectedValueOnce(new RangeError("bogue"));
    await expect(get()).rejects.toBeInstanceOf(RangeError);
  });
});

import { describe, expect, it, vi } from "vitest";
import { csvExport } from "@/core/admin/export-route";
import { exportRegistrations } from "@/features/events/admin/api";
import { exportMembershipRequests } from "@/features/membership/admin/api";
import { GET as exportMemberships } from "./adhesions/export/route";
import { GET as exportEventRegistrations } from "./evenements/[id]/inscrits/export/route";

vi.mock("@/core/admin/export-route", () => ({
  csvExport: vi.fn(async (_permissions: unknown, download: () => Promise<unknown>) => {
    await download();
    return new Response("ok");
  }),
}));
vi.mock("@/features/membership/admin/api", () => ({ exportMembershipRequests: vi.fn() }));
vi.mock("@/features/events/admin/api", () => ({ exportRegistrations: vi.fn() }));

describe("routes d'export CSV", () => {
  it("exporte les adhésions du statut filtré", async () => {
    await exportMemberships(
      new Request("http://localhost/fr/admin/adhesions/export?statut=acceptee"),
    );
    expect(csvExport).toHaveBeenLastCalledWith(
      ["membership:read", "personal-data:export"],
      expect.any(Function),
    );
    expect(exportMembershipRequests).toHaveBeenLastCalledWith("accepted");

    await exportMemberships(new Request("http://localhost/fr/admin/adhesions/export"));
    expect(exportMembershipRequests).toHaveBeenLastCalledWith(undefined);
  });

  it("exporte les inscrits de l'événement", async () => {
    await exportEventRegistrations(new Request("http://localhost/x"), {
      params: Promise.resolve({ locale: "fr", id: "evt-1" }),
    });
    expect(csvExport).toHaveBeenLastCalledWith(
      ["registrations:read", "personal-data:export"],
      expect.any(Function),
    );
    expect(exportRegistrations).toHaveBeenCalledWith("evt-1");
  });
});

import { screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ACCESS_COOKIE } from "@/core/auth/tokens";
import { stubFetch } from "@/test/api";
import { jsonResponse } from "@/test/factories";
import { renderWithProviders } from "@/test/render";
import { fakeRequest } from "@/test/request";
import { listAuditEntries } from "./api";
import { AuditLog } from "./components/audit-log";
import { auditHref, parseAuditQuery } from "./query";
import { auditEntrySchema, type AuditEntry } from "./schema";

vi.mock("next/headers", () => import("@/test/request").then((m) => m.nextHeaders));

const entry = (overrides: Partial<AuditEntry> = {}): AuditEntry =>
  auditEntrySchema.parse({
    id: "a-1",
    at: "2026-12-24T09:00:00Z",
    actor: "Admin local",
    action: "Connexion",
    module: "Sécurité",
    resource: null,
    result: "Succès",
    level: "Info",
    ipAddress: "203.0.113.7",
    details: {},
    ...overrides,
  });

describe("journal d'audit", () => {
  beforeEach(() => {
    fakeRequest.reset();
    fakeRequest.cookies.set(ACCESS_COOKIE, "acces");
  });

  it("filtre le journal par auteur, niveau et module", async () => {
    const fetchMock = stubFetch();
    fetchMock.mockImplementation(async () =>
      jsonResponse({ items: [entry()], total: 1, offset: 0, limit: 20 }),
    );

    await listAuditEntries({ actor: "diallo", level: "Critique", module: "Comptes", page: 1 });
    expect(fetchMock.mock.calls[0][0]).toBe(
      "http://localhost:8000/api/v1/admin/audit-logs?offset=0&limit=20&actor=diallo&level=Critique&module=Comptes",
    );
    await listAuditEntries();
    expect(fetchMock.mock.calls[1][0]).toBe(
      "http://localhost:8000/api/v1/admin/audit-logs?offset=0&limit=20",
    );
  });

  it("lit et écrit les filtres de l'URL", () => {
    const query = parseAuditQuery({ q: "awa", niveau: "Critique", module: "Comptes", page: "2" });
    expect(query).toEqual({ actor: "awa", level: "Critique", module: "Comptes", page: 2 });
    expect(auditHref(query)).toBe("/admin/journal?q=awa&niveau=Critique&module=Comptes&page=2");
    expect(parseAuditQuery({ niveau: "x", module: " " })).toEqual({
      actor: "",
      level: undefined,
      module: undefined,
      page: 1,
    });
    expect(auditHref()).toBe("/admin/journal");
  });

  it("affiche les entrées et filtre par module au clic", () => {
    renderWithProviders(
      <AuditLog
        query={parseAuditQuery({ niveau: "Critique" })}
        entries={{
          items: [
            entry(),
            entry({
              id: "a-2",
              action: "Création",
              resource: "awa@guinea-ia.org",
              module: "Comptes",
              level: "Critique",
            }),
          ],
          total: 2,
          page: 1,
          pageSize: 20,
        }}
      />,
    );

    const table = within(screen.getByRole("table", { name: "Journal d'audit, page 1" }));
    expect(table.getByText("Création : awa@guinea-ia.org")).toBeInTheDocument();
    expect(table.getByRole("link", { name: "Comptes" })).toHaveAttribute(
      "href",
      "/fr/admin/journal?niveau=Critique&module=Comptes",
    );
    expect(table.getAllByText("24 décembre 2026 à 09h00")).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Critique" })).toHaveAttribute("aria-current", "page");
  });

  it("rappelle le module filtré, et annonce un journal vide", () => {
    renderWithProviders(
      <AuditLog
        query={parseAuditQuery({ module: "Comptes" })}
        entries={{ items: [], total: 0, page: 1, pageSize: 20 }}
      />,
    );
    expect(screen.getByText(/Module : Comptes./)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voir tous les modules" })).toHaveAttribute(
      "href",
      "/fr/admin/journal",
    );
    expect(screen.getByText("Aucune entrée pour ces critères.")).toBeInTheDocument();
  });
});

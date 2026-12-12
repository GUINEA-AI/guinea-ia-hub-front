import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { requirePermission } from "@/core/auth/dal";
import { makeUser } from "@/test/auth";
import { renderWithProviders } from "@/test/render";
import { adminMetadata, adminRoute, renderAdminRoute } from "./admin-route";

// Dans une page, `getTranslations("Admin.site.team")` lit la langue de la requête.
vi.mock("next-intl/server", async () => {
  const { intlServer } = await import("@/test/request");
  return {
    getTranslations: (namespace: string) => intlServer.getTranslations({ locale: "fr", namespace }),
  };
});
vi.mock("@/core/auth/dal", () => ({ requirePermission: vi.fn() }));

describe("adminMetadata", () => {
  it("lit le titre de l'onglet dans l'espace demandé", async () => {
    await expect(adminMetadata("Admin.site.team")()).resolves.toEqual({ title: "Équipe" });
    await expect(adminMetadata("Admin.site.team", "newTitle")()).resolves.toEqual({
      title: "Nouveau membre",
    });
  });
});

describe("renderAdminRoute", () => {
  beforeEach(() => {
    vi.mocked(requirePermission).mockReset();
  });

  it("refuse l'accès sans la permission, sans rendre la page", async () => {
    vi.mocked(requirePermission).mockResolvedValue(null);
    const render = vi.fn();

    renderWithProviders(<>{await renderAdminRoute("site:manage", render, {})}</>);

    expect(screen.getByRole("heading", { name: "Accès refusé" })).toBeVisible();
    expect(render).not.toHaveBeenCalled();
    expect(requirePermission).toHaveBeenCalledWith("site:manage");
  });

  it("rend la page avec l'utilisateur et les props", async () => {
    const user = makeUser();
    vi.mocked(requirePermission).mockResolvedValue(user);

    const node = await renderAdminRoute(
      "events:read",
      async ({ user: u, props }) => (
        <p>
          {u.fullName} {props.id}
        </p>
      ),
      { id: "e1" },
    );
    renderWithProviders(<>{node}</>);

    expect(screen.getByText("Aïssatou Diallo e1")).toBeVisible();
  });
});

describe("adminRoute", () => {
  it("renvoie une page enveloppée dans une section asynchrone", () => {
    const Page = adminRoute("site:manage", async () => null);
    const element = Page({});

    expect(element.props.fallback).toBeTruthy();
  });
});

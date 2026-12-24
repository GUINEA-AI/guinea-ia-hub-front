import { refresh } from "next/cache";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getCurrentUser } from "@/core/auth/dal";
import { ACCESS_COOKIE } from "@/core/auth/tokens";
import { stubFetch } from "@/test/api";
import { makeUser } from "@/test/auth";
import { jsonResponse } from "@/test/factories";
import { renderWithProviders } from "@/test/render";
import { fakeRequest } from "@/test/request";
import { createRoleAction, deleteRoleAction, resetRoleAction, updateRoleAction } from "./actions";
import { getRole, listPermissions, listRoles } from "./api";
import { AdminRoles } from "./components/admin-roles";
import { RoleEditor } from "./components/role-editor";
import { roleSchema, toRoleFormValues, type PermissionInfo, type RolePayload } from "./schema";

vi.mock("next/headers", () => import("@/test/request").then((m) => m.nextHeaders));
vi.mock("next/cache", () => ({ refresh: vi.fn() }));
vi.mock("@/i18n/navigation", async () => {
  const actual = await vi.importActual<typeof import("@/i18n/navigation")>("@/i18n/navigation");
  const { i18nNavigation } = await import("@/test/request");
  return { ...actual, redirect: i18nNavigation.redirect };
});
vi.mock("next-intl/server", () => import("@/test/request").then((m) => m.intlServer));
vi.mock("@/core/auth/dal", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/core/auth/dal")>()),
  getCurrentUser: vi.fn(),
}));

const API = "http://localhost:8000/api/v1/admin";
const CATALOGUE: PermissionInfo[] = [
  {
    code: "events:read",
    group: "Contenus du site",
    label: "Voir les événements",
    description: "Y compris les brouillons.",
    sensitive: false,
    reserved: false,
  },
  {
    code: "events:publish",
    group: "Contenus du site",
    label: "Publier les événements",
    description: "Publier, dépublier.",
    sensitive: false,
    reserved: false,
  },
  {
    code: "users:manage",
    group: "Administration",
    label: "Gérer les comptes",
    description: "Comptes et rôles.",
    sensitive: true,
    reserved: true,
  },
];
const payload = (overrides: Partial<RolePayload> = {}): RolePayload => ({
  id: 2,
  name: "Éditeur",
  description: "Rédige et publie.",
  isSystem: true,
  isLocked: false,
  permissions: ["events:read"],
  defaultPermissions: ["events:read", "events:publish"],
  usersCount: 3,
  updatedAt: null,
  ...overrides,
});
const role = (overrides: Partial<RolePayload> = {}) => roleSchema.parse(payload(overrides));

describe("rôles : API et actions", () => {
  let fetchMock: ReturnType<typeof stubFetch>;
  beforeEach(() => {
    fakeRequest.reset();
    fakeRequest.cookies.set(ACCESS_COOKIE, "acces");
    fetchMock = stubFetch();
    vi.mocked(getCurrentUser).mockResolvedValue(makeUser({ permissions: ["users:manage"] }));
  });

  it("lit le catalogue, les rôles et un rôle", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(CATALOGUE));
    fetchMock.mockResolvedValueOnce(jsonResponse([payload()]));
    fetchMock.mockResolvedValueOnce(jsonResponse(payload()));
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ error: { code: "introuvable", message: "Non." } }, 404),
    );
    fetchMock.mockResolvedValueOnce(jsonResponse({ error: { code: "x", message: "Panne." } }, 500));

    await expect(listPermissions()).resolves.toHaveLength(3);
    await expect(listRoles()).resolves.toHaveLength(1);
    await expect(getRole(2)).resolves.toMatchObject({ name: "Éditeur" });
    await expect(getRole(9)).resolves.toBeNull();
    await expect(getRole(2)).rejects.toMatchObject({ status: 500 });
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      `${API}/permissions`,
      `${API}/roles`,
      `${API}/roles/2`,
      `${API}/roles/9`,
      `${API}/roles/2`,
    ]);
  });

  it("crée, modifie, rétablit et supprime un rôle", async () => {
    fetchMock.mockImplementation(async () => jsonResponse(payload({ id: 7, isSystem: false })));
    const values = { ...toRoleFormValues(), name: "Relecteur", permissions: ["events:read"] };

    await expect(createRoleAction("fr", values)).rejects.toMatchObject({ href: "/admin/roles/7" });
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({
      name: "Relecteur",
      description: null,
      permissions: ["events:read"],
    });

    await expect(
      updateRoleAction("fr", 7, { values: { ...values, permissions: [] }, dirty: ["permissions"] }),
    ).resolves.toEqual({ ok: true, message: "Modifications enregistrées." });
    expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toEqual({ permissions: [] });
    await expect(updateRoleAction("fr", 7, { values, dirty: [] })).resolves.toMatchObject({
      ok: true,
    });

    await expect(resetRoleAction("fr", 2)).resolves.toEqual({
      ok: true,
      message: "Permissions par défaut rétablies.",
    });
    expect(fetchMock.mock.calls[2][0]).toBe(`${API}/roles/2/reset`);
    expect(refresh).toHaveBeenCalled();

    fetchMock.mockImplementation(async () => new Response(null, { status: 204 }));
    await expect(deleteRoleAction("fr", 7)).rejects.toMatchObject({ href: "/admin/roles" });
    expect(fetchMock.mock.calls[3][1]?.method).toBe("DELETE");
  });

  it("refuse un nom trop court sans appeler l'API", async () => {
    await expect(
      createRoleAction("fr", { ...toRoleFormValues(), name: "R" }),
    ).resolves.toMatchObject({
      fieldErrors: { name: "Entre 2 et 60 caractères." },
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("rôles : pages", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("liste les rôles prévus et ceux de l'équipe", () => {
    renderWithProviders(
      <AdminRoles
        roles={[role(), role({ id: 7, name: "Relecteur", isSystem: false, usersCount: 0 })]}
      />,
    );

    const table = within(screen.getByRole("table", { name: "Rôles" }));
    expect(table.getByRole("link", { name: "Éditeur" })).toHaveAttribute(
      "href",
      "/fr/admin/roles/2",
    );
    expect(table.getByText("3 comptes")).toBeInTheDocument();
    expect(table.getByText("Aucun compte")).toBeInTheDocument();
    expect(table.getByText("Créé par l'équipe")).toBeInTheDocument();
  });

  it("coche une permission et enregistre la liste complète", async () => {
    const action = vi.spyOn(await import("./actions"), "updateRoleAction");
    action.mockResolvedValue({ ok: true, message: "Modifications enregistrées." });
    const user = userEvent.setup();
    renderWithProviders(<RoleEditor role={role()} catalogue={CATALOGUE} />);

    expect(screen.getByRole("checkbox", { name: "Voir les événements" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: /Gérer les comptes/ })).toBeDisabled();
    expect(screen.getByText("Sensible")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /^Rôle/ })).toBeDisabled();

    await user.click(screen.getByRole("checkbox", { name: "Publier les événements" }));
    await user.click(screen.getByRole("checkbox", { name: "Voir les événements" }));
    await user.click(screen.getByRole("checkbox", { name: "Voir les événements" }));
    await user.click(screen.getByRole("button", { name: "Enregistrer" }));
    await waitFor(() =>
      expect(action).toHaveBeenCalledWith(
        "fr",
        2,
        expect.objectContaining({
          values: expect.objectContaining({ permissions: ["events:publish", "events:read"] }),
        }),
      ),
    );
  });

  it("rétablit les permissions d'un rôle prévu", async () => {
    const reset = vi.spyOn(await import("./actions"), "resetRoleAction");
    reset.mockResolvedValue({ ok: true, message: "Permissions par défaut rétablies." });
    const user = userEvent.setup();
    renderWithProviders(<RoleEditor role={role()} catalogue={CATALOGUE} />);

    await user.click(screen.getByRole("button", { name: "Rétablir les permissions par défaut" }));
    expect(reset).toHaveBeenCalledWith("fr", 2);
    expect(await screen.findByText("Permissions par défaut rétablies.")).toBeInTheDocument();
  });

  it("propose la suppression d'un rôle de l'équipe, et crée un nouveau rôle", async () => {
    const remove = vi.spyOn(await import("./actions"), "deleteRoleAction");
    remove.mockResolvedValue(undefined as never);
    const create = vi.spyOn(await import("./actions"), "createRoleAction");
    create.mockResolvedValue(undefined as never);
    const user = userEvent.setup();
    const { unmount } = renderWithProviders(
      <RoleEditor
        role={role({ id: 7, name: "Relecteur", isSystem: false })}
        catalogue={CATALOGUE}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Supprimer le rôle" }));
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Supprimer le rôle" }));
    expect(remove).toHaveBeenCalledWith("fr", 7);
    unmount();

    renderWithProviders(<RoleEditor catalogue={CATALOGUE} />);
    expect(screen.getByRole("heading", { level: 1, name: "Nouveau rôle" })).toBeInTheDocument();
    await user.type(screen.getByRole("textbox", { name: /^Rôle/ }), "Relecteur");
    await user.click(screen.getByRole("button", { name: "Créer le rôle" }));
    await waitFor(() =>
      expect(create).toHaveBeenCalledWith("fr", expect.objectContaining({ name: "Relecteur" })),
    );
  });

  it("verrouille le Super-administrateur", () => {
    renderWithProviders(
      <RoleEditor
        role={role({ id: 1, name: "Super-administrateur", isLocked: true })}
        catalogue={CATALOGUE}
      />,
    );
    expect(
      screen.getByText(
        "Le Super-administrateur a toutes les permissions : elles ne se modifient pas.",
      ),
    ).toBeInTheDocument();
    for (const box of screen.getAllByRole("checkbox")) expect(box).toBeDisabled();
    expect(
      screen.queryByRole("button", { name: /Rétablir|Supprimer|Enregistrer/ }),
    ).not.toBeInTheDocument();
  });
});

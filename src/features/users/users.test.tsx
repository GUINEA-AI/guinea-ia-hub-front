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
import { createUserAction, updateUserAction } from "./actions";
import { createUser, findUser, listUsers, updateUser } from "./api";
import { AdminUsers } from "./components/admin-users";
import { NewUserPage, UserPage } from "./components/user-forms";
import { toUserUpdateValues, userCreateDefaults, userSchema, type UserPayload } from "./schema";

vi.mock("next/headers", () => import("@/test/request").then((m) => m.nextHeaders));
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

const API = "http://localhost:8000/api/v1/admin/users";
const payload = (overrides: Partial<UserPayload> = {}): UserPayload => ({
  id: "u-1",
  email: "editeur@guinea-ia.org",
  fullName: "Éditeur Démo",
  role: "Éditeur",
  isActive: true,
  lastLoginAt: "2026-12-24T09:00:00Z",
  ...overrides,
});
const ROLES = ["Super-administrateur", "Éditeur", "Gestionnaire"];

describe("comptes : API et actions", () => {
  let fetchMock: ReturnType<typeof stubFetch>;
  beforeEach(() => {
    fakeRequest.reset();
    fakeRequest.cookies.set(ACCESS_COOKIE, "acces");
    fetchMock = stubFetch();
    vi.mocked(getCurrentUser).mockResolvedValue(makeUser({ permissions: ["users:manage"] }));
  });

  it("liste les comptes et retrouve un compte parmi les 100 premiers", async () => {
    fetchMock.mockImplementation(async () =>
      jsonResponse({ items: [payload()], total: 1, offset: 0, limit: 20 }),
    );
    await expect(listUsers(2)).resolves.toMatchObject({ total: 1 });
    expect(fetchMock.mock.calls[0][0]).toBe(`${API}?offset=20&limit=20`);
    await expect(findUser("u-1")).resolves.toMatchObject({ fullName: "Éditeur Démo" });
    expect(fetchMock.mock.calls[1][0]).toBe(`${API}?offset=0&limit=100`);
    await expect(findUser("inconnu")).resolves.toBeNull();
  });

  it("crée et modifie un compte", async () => {
    fetchMock.mockImplementation(async () => jsonResponse(payload()));
    await createUser({ fullName: "A B", email: "a@b.org", role: "Éditeur", password: "x" });
    await updateUser("u 1", { isActive: false });
    expect(fetchMock.mock.calls[0][1]?.method).toBe("POST");
    expect(fetchMock.mock.calls[1][0]).toBe(`${API}/u%201`);
  });

  it("crée le compte puis revient à la liste, après avoir vérifié le mot de passe", async () => {
    fetchMock.mockResolvedValue(jsonResponse(payload(), 201));
    const values = {
      ...userCreateDefaults,
      fullName: "Awa Camara",
      email: "awa@guinea-ia.org",
      role: "Éditeur",
      password: "motdepasse2026",
    };

    await expect(createUserAction("fr", { ...values, password: "court1" })).resolves.toMatchObject({
      fieldErrors: { password: "Au moins 12 caractères, avec une lettre et un chiffre." },
    });
    await expect(
      createUserAction("fr", { ...values, password: "aaaaaaaaaaaaaa" }),
    ).resolves.toMatchObject({ ok: false });
    await expect(createUserAction("fr", values)).rejects.toMatchObject({
      href: "/admin/utilisateurs",
    });
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({
      fullName: "Awa Camara",
      email: "awa@guinea-ia.org",
      role: "Éditeur",
      password: "motdepasse2026",
    });
  });

  it("n'envoie que les champs modifiés, et refuse sans users:manage", async () => {
    fetchMock.mockResolvedValue(jsonResponse(payload({ isActive: false })));
    const values = { ...toUserUpdateValues(userSchema.parse(payload())), isActive: false };

    await expect(updateUserAction("fr", "u-1", { values, dirty: ["isActive"] })).resolves.toEqual({
      ok: true,
      message: "Modifications enregistrées.",
    });
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({ isActive: false });
    await expect(updateUserAction("fr", "u-1", { values, dirty: [] })).resolves.toEqual({
      ok: true,
      message: "Aucune modification à enregistrer.",
    });

    vi.mocked(getCurrentUser).mockResolvedValue(makeUser({ permissions: ["dashboard:read"] }));
    await expect(updateUserAction("fr", "u-1", { values, dirty: ["isActive"] })).resolves.toEqual({
      ok: false,
      message: "Votre compte n'a pas le droit de faire cette action.",
    });
  });
});

describe("comptes : pages", () => {
  it("liste les comptes avec leur rôle, leur dernière connexion et leur état", () => {
    renderWithProviders(
      <AdminUsers
        page={1}
        users={{
          items: [
            userSchema.parse(payload()),
            userSchema.parse(
              payload({ id: "u-2", fullName: "Ancien", isActive: false, lastLoginAt: null }),
            ),
          ],
          total: 2,
          page: 1,
          pageSize: 20,
        }}
      />,
    );

    const table = within(screen.getByRole("table", { name: "Comptes, page 1" }));
    expect(table.getByRole("link", { name: "Éditeur Démo" })).toHaveAttribute(
      "href",
      "/fr/admin/utilisateurs/u-1",
    );
    expect(table.getByText("24 décembre 2026")).toBeInTheDocument();
    expect(table.getByText("Jamais")).toBeInTheDocument();
    expect(table.getByText("Désactivé")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Nouveau compte" })).toHaveAttribute(
      "href",
      "/fr/admin/utilisateurs/nouveau",
    );
  });

  it("crée un compte avec le rôle choisi", async () => {
    const action = vi.spyOn(await import("./actions"), "createUserAction");
    action.mockResolvedValue(undefined as never);
    const user = userEvent.setup();
    renderWithProviders(<NewUserPage roles={ROLES} />);

    await user.type(screen.getByRole("textbox", { name: /Nom complet/ }), "Awa Camara");
    await user.type(screen.getByRole("textbox", { name: /Adresse e-mail/ }), "awa@guinea-ia.org");
    await user.click(screen.getByRole("combobox", { name: /Rôle/ }));
    await user.click(await screen.findByRole("option", { name: "Gestionnaire" }));
    await user.type(screen.getByLabelText(/Mot de passe provisoire/), "motdepasse2026");
    await user.click(screen.getByRole("button", { name: "Créer le compte" }));

    await waitFor(() =>
      expect(action).toHaveBeenCalledWith("fr", {
        fullName: "Awa Camara",
        email: "awa@guinea-ia.org",
        role: "Gestionnaire",
        password: "motdepasse2026",
      }),
    );
  });

  it("désactive un compte", async () => {
    const action = vi.spyOn(await import("./actions"), "updateUserAction");
    action.mockResolvedValue({ ok: true, message: "Modifications enregistrées." });
    const user = userEvent.setup();
    renderWithProviders(<UserPage user={userSchema.parse(payload())} roles={ROLES} />);

    expect(screen.getByText("editeur@guinea-ia.org")).toBeInTheDocument();
    await user.click(screen.getByRole("checkbox", { name: "Compte actif" }));
    await user.click(screen.getByRole("button", { name: "Enregistrer" }));
    await waitFor(() =>
      expect(action).toHaveBeenCalledWith("fr", "u-1", {
        values: { fullName: "Éditeur Démo", role: "Éditeur", isActive: false },
        dirty: ["isActive"],
      }),
    );
    expect(await screen.findByText("Modifications enregistrées.")).toBeInTheDocument();
  });
});

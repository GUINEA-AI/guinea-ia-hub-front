import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/core/api/client";
import { makeUser } from "@/test/auth";
import { adminAction } from "./admin-action";
import { getCurrentUser } from "./dal";

vi.mock("./dal", () => ({ getCurrentUser: vi.fn() }));
vi.mock("@/i18n/navigation", () => import("@/test/request").then((m) => m.i18nNavigation));
vi.mock("next-intl/server", () => import("@/test/request").then((m) => m.intlServer));

const SESSION_ENDED = { href: "/admin/connexion?session=expiree" };
const FORBIDDEN = "Votre compte n'a pas le droit de faire cette action.";
const UNAVAILABLE = "L'action n'a pas abouti. Réessayez dans un instant.";

const currentUser = vi.mocked(getCurrentUser);
const run = vi.fn();

function signIn(permissions = makeUser().permissions) {
  currentUser.mockResolvedValue(makeUser({ permissions }));
}

describe("adminAction", () => {
  beforeEach(() => {
    currentUser.mockReset();
    run.mockReset();
  });

  it("lance l'action avec l'utilisateur et la langue vérifiée", async () => {
    signIn();
    run.mockResolvedValue({ ok: true, message: "Enregistré." });

    await expect(adminAction("xx", "events:write", run)).resolves.toEqual({
      ok: true,
      message: "Enregistré.",
    });
    expect(run).toHaveBeenCalledWith({ user: makeUser(), locale: "fr" });
  });

  it("renvoie vers la connexion sans session, ou quand l'API refuse le jeton", async () => {
    currentUser.mockResolvedValue(null);
    await expect(adminAction("fr", "events:write", run)).rejects.toMatchObject(SESSION_ENDED);
    expect(run).not.toHaveBeenCalled();

    signIn();
    run.mockRejectedValue(new ApiError("Authentification requise.", 401, { code: "x" }));
    await expect(adminAction("fr", "events:write", run)).rejects.toMatchObject(SESSION_ENDED);
  });

  it("refuse sans la permission, sans appeler l'action", async () => {
    signIn(["events:read"]);

    await expect(adminAction("fr", "events:publish", run)).resolves.toEqual({
      ok: false,
      message: FORBIDDEN,
    });
    expect(run).not.toHaveBeenCalled();
  });

  it("affiche le message et les erreurs par champ du backend", async () => {
    signIn();
    const fieldErrors = { endsAt: "La fin doit être postérieure au début." };
    run.mockRejectedValue(
      new ApiError("Les données fournies sont invalides.", 422, {
        code: "donnees_invalides",
        fieldErrors,
      }),
    );

    await expect(adminAction("fr", "events:write", run)).resolves.toEqual({
      ok: false,
      message: "Les données fournies sont invalides.",
      fieldErrors,
    });
  });

  it("remplace un message technique par un message générique, sans déconnecter", async () => {
    signIn();
    run.mockRejectedValue(new ApiError("POST /v1/admin/events : API injoignable"));
    await expect(adminAction("fr", "events:write", run)).resolves.toEqual({
      ok: false,
      message: UNAVAILABLE,
    });

    currentUser.mockRejectedValue(new ApiError("GET /v1/auth/me : HTTP 503", 503));
    await expect(adminAction("fr", "events:write", run)).resolves.toEqual({
      ok: false,
      message: UNAVAILABLE,
    });
  });

  it("laisse remonter les autres exceptions", async () => {
    signIn();
    const bug = new TypeError("bug");
    run.mockRejectedValue(bug);

    await expect(adminAction("fr", "events:write", run)).rejects.toBe(bug);
  });
});

import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/render";
import { login, type LoginState } from "./actions";
import { LoginForm } from "./login-form";
import { LoginPage } from "./login-page";

vi.mock("./actions", () => ({ login: vi.fn() }));

const loginMock = vi.mocked(login);
// Le libellé se termine par l'astérisque des champs obligatoires.
const EMAIL = /^Adresse e-mail/;
const PASSWORD = /^Mot de passe/;

async function submit(email = "editeur@guinea-ia.org") {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(EMAIL), email);
  await user.type(screen.getByLabelText(PASSWORD), "secret");
  await user.click(screen.getByRole("button", { name: "Se connecter" }));
}

describe("LoginForm", () => {
  beforeEach(() => {
    loginMock.mockReset();
  });

  it("relie les libellés aux champs et propose la saisie automatique", () => {
    renderWithProviders(<LoginForm />);

    expect(screen.getByLabelText(EMAIL)).toHaveAttribute("autocomplete", "username");
    expect(screen.getByLabelText(PASSWORD)).toHaveAttribute("autocomplete", "current-password");
    expect(screen.getByLabelText(EMAIL)).not.toHaveAttribute("aria-invalid");
    expect(screen.getByLabelText(EMAIL)).toHaveAttribute("placeholder", "prenom.nom@guinea-ia.org");
  });

  it("affiche et masque le mot de passe", async () => {
    renderWithProviders(<LoginForm />);
    const password = screen.getByLabelText(PASSWORD);
    const toggle = screen.getByRole("button", { name: "Afficher le mot de passe" });

    expect(password).toHaveAttribute("type", "password");
    await userEvent.click(toggle);
    expect(password).toHaveAttribute("type", "text");
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(toggle);
    expect(password).toHaveAttribute("type", "password");
  });

  it("signale la fin de session, puis laisse la place à une erreur de connexion", async () => {
    loginMock.mockResolvedValue({ error: "invalidCredentials" });
    renderWithProviders(<LoginForm sessionEnded />);

    expect(screen.getByRole("status")).toHaveTextContent(
      "Votre session a pris fin. Reconnectez-vous pour continuer.",
    );

    await submit();

    expect(await screen.findByRole("alert")).toHaveTextContent("Identifiants incorrects.");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("transmet la page demandée à l'action", async () => {
    loginMock.mockResolvedValue({});
    renderWithProviders(<LoginForm next="/fr/admin/evenements" />);

    await submit();

    await waitFor(() => expect(loginMock).toHaveBeenCalledOnce());
    const [locale, , formData] = loginMock.mock.calls[0];
    expect(locale).toBe("fr");
    expect(formData.get("suite")).toBe("/fr/admin/evenements");
    expect(formData.get("email")).toBe("editeur@guinea-ia.org");
  });

  it("affiche l'erreur, la relie aux champs et garde l'e-mail", async () => {
    loginMock.mockImplementation(async (_locale, _state, formData): Promise<LoginState> => ({
      error: "invalidCredentials",
      email: String(formData.get("email")),
    }));
    renderWithProviders(<LoginForm />);

    await submit();

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Identifiants incorrects.");
    const email = screen.getByLabelText(EMAIL);
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(email).toHaveAttribute("aria-describedby", alert.id);
    expect(email).toHaveValue("editeur@guinea-ia.org");
  });

  it("désactive le bouton pendant l'envoi", async () => {
    loginMock.mockReturnValue(new Promise(() => undefined));
    renderWithProviders(<LoginForm />);

    await submit();

    expect(await screen.findByRole("button", { name: "Connexion…" })).toBeDisabled();
  });
});

describe("LoginPage", () => {
  it("affiche le slogan des bannières et le choix du thème", () => {
    renderWithProviders(
      <LoginPage>
        <LoginForm />
      </LoginPage>,
    );

    expect(
      screen.getByText(/Faire de la Guinée un acteur de l'IA/, { selector: "p" }),
    ).toHaveTextContent("Faire de la Guinée un acteur de l'IA, pas seulement un consommateur.");
    expect(screen.getByText(/publier les événements/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /thème/i })).toBeInTheDocument();
  });

  it("affiche le titre, le formulaire et le retour au site", () => {
    renderWithProviders(
      <LoginPage>
        <LoginForm />
      </LoginPage>,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Connexion" })).toBeVisible();
    expect(screen.getByText("Espace d'administration")).toBeVisible();
    expect(screen.getByText(/Demandez une invitation à un administrateur/)).toBeVisible();
    expect(screen.getByRole("main")).toHaveAttribute("id", "contenu");
    expect(screen.getByRole("link", { name: "Retour au site" })).toHaveAttribute("href", "/fr");
    expect(screen.getByRole("link", { name: "Aller au contenu" })).toBeInTheDocument();
  });
});

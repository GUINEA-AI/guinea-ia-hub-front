import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ActionState } from "@/core/auth/admin-action";
import { makeEventAdminPayload } from "@/test/factories";
import { uploadImageAction } from "@/features/media/actions";
import { renderWithProviders } from "@/test/render";
import { createEventAction, updateEventAction } from "../actions";
import { eventAdminSchema, type EventAdmin, type EventAdminPayload } from "../schema";
import { EventForm } from "./event-form";

vi.mock("../actions", () => ({ createEventAction: vi.fn(), updateEventAction: vi.fn() }));
vi.mock("@/features/media/actions", () => ({ uploadImageAction: vi.fn() }));

const createMock = vi.mocked(createEventAction);
const updateMock = vi.mocked(updateEventAction);
const uploadMock = vi.mocked(uploadImageAction);

const makeAdminEvent = (overrides: Partial<EventAdminPayload> = {}): EventAdmin =>
  eventAdminSchema.parse(makeEventAdminPayload(overrides));

function renderForm(props: Partial<React.ComponentProps<typeof EventForm>> = {}) {
  const onResult = vi.fn();
  renderWithProviders(<EventForm onResult={onResult} {...props} />);
  return { onResult, user: userEvent.setup() };
}

const textbox = (name: string) => screen.getByRole("textbox", { name });
const combobox = (name: string) => screen.getByRole("combobox", { name });

/** Ouvre une liste de choix et prend une option. */
async function choose(user: ReturnType<typeof userEvent.setup>, field: string, option: string) {
  await user.click(combobox(field));
  await user.click(await screen.findByRole("option", { name: option }));
}
const submitButton = () => screen.getByRole("button", { name: /^(Créer|Création|Enregistr)/ });

/** Une promesse que le test résout lui-même, pour observer l'état pendant l'envoi. */
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

describe("EventForm", () => {
  beforeEach(() => {
    createMock.mockReset();
    updateMock.mockReset();
  });

  it("regroupe les champs en blocs et préremplit l'organisateur", async () => {
    const { user } = renderForm();

    for (const legend of [
      "Informations",
      "Date et lieu",
      "Inscription",
      "Intervenants",
      "Présentation",
      "Image de couverture",
      "Référencement",
    ]) {
      expect(screen.getByRole("group", { name: legend })).toBeInTheDocument();
    }
    expect(textbox("Organisateur")).toHaveValue("Guinea AI");
    expect(combobox("Catégorie")).toHaveTextContent("Choisir une catégorie");
    expect(combobox("Format")).toHaveTextContent("Présentiel");
    expect(screen.getByRole("checkbox", { name: "Mettre en avant" })).not.toBeChecked();
    expect(screen.getByText("Aucun intervenant pour le moment.")).toBeInTheDocument();

    await user.click(combobox("Format"));
    const options = within(await screen.findByRole("listbox")).getAllByRole("option");
    expect(options.map((option) => option.textContent)).toEqual([
      "Présentiel",
      "En ligne",
      "Hybride",
    ]);
    expect(options[0]).toHaveAttribute("aria-selected", "true");
  });

  it("signale les champs à corriger et place le focus sur le premier", async () => {
    const { onResult, user } = renderForm();

    await user.click(submitButton());

    const title = textbox("Titre");
    await waitFor(() => expect(title).toHaveFocus());
    expect(title).toHaveAttribute("aria-invalid", "true");
    expect(title).toHaveAccessibleDescription("Le titre doit faire entre 3 et 160 caractères.");
    expect(combobox("Catégorie")).toHaveAccessibleDescription("Ce champ est obligatoire.");
    expect(screen.getByLabelText(/^Début/)).toHaveAccessibleDescription(
      "À l'heure de Conakry. Ce champ est obligatoire.",
    );
    // Les règles de cohérence (lieu, dates) ne passent qu'une fois les champs eux-mêmes valides.
    expect(textbox("Lieu")).not.toHaveAttribute("aria-invalid");
    expect(onResult).toHaveBeenCalledWith({
      ok: false,
      message: "Certains champs sont à corriger.",
    });
    expect(createMock).not.toHaveBeenCalled();
  });

  it("crée le brouillon avec les valeurs saisies", async () => {
    const pending = deferred<ActionState>();
    createMock.mockReturnValue(pending.promise);
    const { onResult, user } = renderForm();

    await user.type(textbox("Titre"), "Atelier vision");
    await choose(user, "Catégorie", "Atelier");
    expect(combobox("Catégorie")).toHaveTextContent("Atelier");
    fireEvent.change(screen.getByLabelText(/^Début/), { target: { value: "2027-01-20T09:30" } });
    await user.click(submitButton());
    // Le lieu manquant n'est signalé qu'une fois les champs valides.
    expect(await screen.findByText(/^Indiquez le lieu/)).toBeInTheDocument();
    await user.type(textbox("Lieu"), "Conakry");
    onResult.mockClear();
    await user.click(screen.getByRole("checkbox", { name: "Mettre en avant" }));
    await user.click(submitButton());

    await waitFor(() => expect(submitButton()).toHaveTextContent("Création…"));
    expect(submitButton()).toBeDisabled();
    expect(createMock).toHaveBeenCalledWith(
      "fr",
      {},
      expect.objectContaining({
        title: "Atelier vision",
        category: "Atelier",
        startsAt: "2027-01-20T09:30",
        location: "Conakry",
        isFeatured: true,
      }),
    );

    // La création réussie redirige : l'action ne renvoie rien.
    pending.resolve(undefined as never);
    await waitFor(() => expect(submitButton()).toHaveTextContent("Créer le brouillon"));
    expect(onResult).not.toHaveBeenCalled();
  });

  it("enregistre seulement les champs modifiés, puis retire l'avertissement", async () => {
    updateMock.mockResolvedValue({ ok: true, message: "Modifications enregistrées." });
    const event = makeAdminEvent();
    const { onResult, user } = renderForm({ event });

    expect(textbox("Titre")).toHaveValue(event.title);
    expect(screen.queryByText("Modifications non enregistrées.")).not.toBeInTheDocument();
    await user.clear(textbox("Résumé"));
    await user.type(textbox("Résumé"), "Nouveau résumé");
    expect(screen.getByText("Modifications non enregistrées.")).toBeInTheDocument();
    expect(screen.getByText("14 / 300")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Enregistrer" }));

    await waitFor(() =>
      expect(onResult).toHaveBeenCalledWith({ ok: true, message: "Modifications enregistrées." }),
    );
    expect(updateMock).toHaveBeenCalledWith(
      "fr",
      event.id,
      {},
      {
        values: expect.objectContaining({ summary: "Nouveau résumé" }),
        dirty: ["summary"],
      },
    );
    expect(screen.queryByText("Modifications non enregistrées.")).not.toBeInTheDocument();
  });

  it("affiche les erreurs du serveur sous leur champ", async () => {
    updateMock.mockResolvedValue({
      ok: false,
      message: "Certains champs sont à corriger.",
      fieldErrors: { startsAt: "La date est déjà passée.", "speakers.0.name": "Nom refusé." },
    });
    const event = makeAdminEvent({ speakers: [{ name: "Aïssatou Diallo", role: null }] });
    const { onResult, user } = renderForm({ event });

    await user.click(screen.getByRole("button", { name: "Enregistrer" }));

    const startsAt = screen.getByLabelText(/^Début/);
    await waitFor(() => expect(startsAt).toHaveFocus());
    expect(startsAt).toHaveAccessibleDescription("À l'heure de Conakry. La date est déjà passée.");
    expect(textbox("Nom")).toHaveAccessibleDescription("Nom refusé.");
    expect(onResult).toHaveBeenCalledWith(expect.objectContaining({ ok: false }));
    // Échec : rien n'a été enregistré, le formulaire n'est pas remis à zéro.
    expect(textbox("Nom")).toHaveValue("Aïssatou Diallo");
  });

  it("ne signale une liste vide qu'à sa fermeture, pas à son ouverture", async () => {
    const { user } = renderForm();
    const category = combobox("Catégorie");

    await user.click(category);
    await screen.findByRole("listbox");
    expect(category).not.toHaveAttribute("aria-invalid");

    await user.keyboard("{Escape}");
    await waitFor(() => expect(category).toHaveAccessibleDescription("Ce champ est obligatoire."));
  });

  it("n'affiche que les champs utiles au mode d'inscription", async () => {
    const { user } = renderForm();

    expect(screen.queryByRole("textbox", { name: "Lien d'inscription" })).not.toBeInTheDocument();
    expect(screen.queryByRole("spinbutton")).not.toBeInTheDocument();

    await choose(user, "Mode d'inscription", "Lien externe");
    expect(textbox("Lien d'inscription")).toBeInTheDocument();
    expect(screen.queryByRole("spinbutton")).not.toBeInTheDocument();

    await choose(user, "Mode d'inscription", "Formulaire du site");
    expect(screen.getByRole("spinbutton", { name: "Nombre de places" })).toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: "Lien d'inscription" })).not.toBeInTheDocument();
  });

  it("ajoute, réordonne et retire les intervenants", async () => {
    const { user } = renderForm();
    const add = screen.getByRole("button", { name: "Ajouter un intervenant" });

    await user.click(add);
    expect(textbox("Nom")).toHaveFocus();
    await user.type(textbox("Nom"), "Aïssatou");
    await user.click(add);
    await user.type(screen.getAllByRole("textbox", { name: "Nom" })[1], "Mamadou");

    const names = () =>
      screen
        .getAllByRole("textbox", { name: "Nom" })
        .map((input) => (input as HTMLInputElement).value);
    expect(screen.getByRole("group", { name: "Intervenant 2" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Monter l'intervenant 1" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Descendre l'intervenant 2" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Descendre l'intervenant 1" }));
    expect(names()).toEqual(["Mamadou", "Aïssatou"]);
    await user.click(screen.getByRole("button", { name: "Monter l'intervenant 2" }));
    expect(names()).toEqual(["Aïssatou", "Mamadou"]);
    await user.click(screen.getByRole("button", { name: "Retirer l'intervenant 1" }));
    expect(names()).toEqual(["Mamadou"]);
  });

  it("limite les intervenants à 30", () => {
    const speakers = Array.from({ length: 30 }, (_, index) => ({
      name: `Nom ${index}`,
      role: null,
    }));
    renderForm({ event: makeAdminEvent({ speakers }) });

    expect(screen.getByRole("button", { name: "Ajouter un intervenant" })).toBeDisabled();
  });

  it("signale une liste d'intervenants trop longue", async () => {
    const speakers = Array.from({ length: 31 }, (_, index) => ({
      name: `Nom ${index}`,
      role: null,
    }));
    const { user } = renderForm({ event: makeAdminEvent({ speakers }) });

    await user.click(screen.getByRole("button", { name: "Enregistrer" }));

    expect(await screen.findByText("30 intervenants au plus.")).toBeInTheDocument();
  });

  it("montre l'aperçu d'une adresse d'image valide", async () => {
    const { user } = renderForm();
    const url = textbox("Adresse de l'image");

    await user.type(url, "couverture.jpg");
    expect(screen.queryByText("Aperçu de l'image de couverture")).not.toBeInTheDocument();

    await user.clear(url);
    await user.type(url, "/media/couverture.jpg");
    const preview = screen.getByText("Aperçu de l'image de couverture").closest("figure");
    expect(preview?.querySelector("img")).toHaveAttribute(
      "src",
      "http://localhost:8000/media/couverture.jpg",
    );
  });

  it("remplit l'adresse avec l'image envoyée depuis l'appareil", async () => {
    uploadMock.mockResolvedValue({ ok: true, message: "Image envoyée.", url: "/media/envoi.webp" });
    const { user } = renderForm({ canUpload: true });
    const input = document.querySelector<HTMLInputElement>("input[type=file]");

    await user.upload(
      input as HTMLInputElement,
      new File(["x"], "envoi.png", { type: "image/png" }),
    );

    await waitFor(() => expect(textbox("Adresse de l'image")).toHaveValue("/media/envoi.webp"));
    expect(screen.getByText("Modifications non enregistrées.")).toBeInTheDocument();
    expect(screen.getByText("Aperçu de l'image de couverture")).toBeInTheDocument();
  });

  it("ne propose l'envoi d'image qu'avec media:upload, hors lecture seule", () => {
    renderForm({ canUpload: true, readOnly: true });
    expect(screen.queryByRole("button", { name: "Choisir une image" })).not.toBeInTheDocument();
  });

  it("signale un texte trop long dans le compteur", async () => {
    const { user } = renderForm();

    await user.type(textbox("Titre pour les moteurs de recherche"), "x".repeat(71));

    expect(screen.getByText("71 / 70")).toHaveClass("text-destructive");
  });

  it("avertit avant de quitter la page avec des modifications", async () => {
    const { user } = renderForm();
    const leave = () => {
      const event = new Event("beforeunload", { cancelable: true });
      window.dispatchEvent(event);
      return event.defaultPrevented;
    };

    expect(leave()).toBe(false);
    await user.type(textbox("Titre"), "Brouillon");
    expect(leave()).toBe(true);
  });

  it("en lecture seule, désactive les champs et n'offre aucun bouton", async () => {
    const event = makeAdminEvent({ speakers: [{ name: "Aïssatou Diallo", role: "Chercheuse" }] });
    renderForm({ event, readOnly: true });

    expect(
      screen.getByText("Lecture seule : votre compte ne peut pas modifier les événements."),
    ).toBeInTheDocument();
    expect(textbox("Titre")).toBeDisabled();
    expect(textbox("Nom")).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Enregistrer" })).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Ajouter un intervenant" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /intervenant 1/ })).not.toBeInTheDocument();
    expect(
      await screen.findByRole("textbox", { name: "Présentation de l'événement" }),
    ).toHaveAttribute("aria-readonly", "true");
    expect(screen.queryByRole("toolbar")).not.toBeInTheDocument();
  });

  it("envoie la présentation saisie dans l'éditeur", async () => {
    updateMock.mockResolvedValue({ ok: true, message: "Modifications enregistrées." });
    const event = makeAdminEvent({ description: "<p>Programme</p>" });
    const { user } = renderForm({ event });

    await screen.findByRole("textbox", { name: "Présentation de l'événement" });
    await user.click(screen.getByRole("button", { name: "Titre de section" }));
    await user.click(screen.getByRole("button", { name: "Enregistrer" }));

    await waitFor(() =>
      expect(updateMock).toHaveBeenCalledWith(
        "fr",
        event.id,
        {},
        {
          values: expect.objectContaining({ description: "<h2>Programme</h2>" }),
          dirty: ["description"],
        },
      ),
    );
  });
});

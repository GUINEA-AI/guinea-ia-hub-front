import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fallbackChoices } from "@/core/meta/choices";
import { renderWithProviders } from "@/test/render";
import { submitMembershipAction } from "../actions";
import { JoinForm } from "./join-form";

vi.mock("../actions", () => ({ submitMembershipAction: vi.fn() }));
const submitMock = vi.mocked(submitMembershipAction);

function renderForm() {
  renderWithProviders(<JoinForm choices={fallbackChoices} />);
  return userEvent.setup();
}

async function choose(user: ReturnType<typeof userEvent.setup>, field: RegExp, option: string) {
  await user.click(screen.getByRole("combobox", { name: field }));
  await user.click(await screen.findByRole("option", { name: option }));
}

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByRole("textbox", { name: /^Prénom/ }), "Awa");
  await user.type(screen.getByRole("textbox", { name: /^Nom/ }), "Camara");
  await user.type(screen.getByRole("textbox", { name: /Adresse e-mail/ }), "awa@example.org");
  await choose(user, /Ville/, "Kindia");
  await user.type(screen.getByRole("textbox", { name: /Profession/ }), "Étudiante");
  await choose(user, /Domaine/, "Data");
  await choose(user, /niveau/, "Débutant");
  await user.type(
    screen.getByRole("textbox", { name: /Pourquoi/ }),
    "Je veux apprendre l'IA avec la communauté.",
  );
  await user.click(screen.getByRole("checkbox", { name: /J'accepte/ }));
}

describe("JoinForm", () => {
  beforeEach(() => submitMock.mockReset());

  it("envoie la demande puis affiche la confirmation", async () => {
    submitMock.mockResolvedValue({ ok: true, message: "Votre demande a bien été reçue." });
    const user = renderForm();

    await fillValid(user);
    await user.click(screen.getByRole("button", { name: "Envoyer ma demande" }));

    await waitFor(() =>
      expect(submitMock).toHaveBeenCalledWith(
        "fr",
        expect.objectContaining({
          firstName: "Awa",
          city: "Kindia",
          aiLevel: "Débutant",
          consent: true,
          website: "",
        }),
      ),
    );
    const heading = await screen.findByRole("heading", { name: "Merci !" });
    expect(heading).toHaveFocus();
    expect(screen.getByText("Votre demande a bien été reçue.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Envoyer une autre demande" }));
    expect(screen.getByRole("textbox", { name: /^Prénom/ })).toHaveValue("");
  });

  it("signale les champs à corriger, accord compris, sans envoyer", async () => {
    const user = renderForm();

    await user.click(screen.getByRole("button", { name: "Envoyer ma demande" }));

    expect(await screen.findByText("Certains champs sont à corriger.")).toBeVisible();
    expect(screen.getByRole("checkbox", { name: /J'accepte/ })).toHaveAccessibleDescription(
      /Cochez cette case pour envoyer votre demande./,
    );
    expect(screen.getByRole("textbox", { name: /Pourquoi/ })).toHaveAccessibleDescription(
      /Ce champ est obligatoire./,
    );
    expect(submitMock).not.toHaveBeenCalled();
  });

  it("affiche le refus du serveur et ses erreurs sous les champs", async () => {
    submitMock.mockResolvedValue({
      ok: false,
      message: "Certains champs sont à corriger.",
      fieldErrors: { phone: "Numéro de téléphone invalide." },
    });
    const user = renderForm();

    await fillValid(user);
    await user.type(screen.getByRole("textbox", { name: /Téléphone/ }), "12");
    await user.click(screen.getByRole("button", { name: "Envoyer ma demande" }));

    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: /Téléphone/ })).toHaveAccessibleDescription(
        /Numéro de téléphone invalide./,
      ),
    );
    expect(screen.getByText("Certains champs sont à corriger.")).toBeVisible();
    expect(screen.queryByRole("heading", { name: "Merci !" })).not.toBeInTheDocument();
  });

  it("cache le champ piège aux personnes", () => {
    renderForm();
    const trap = document.getElementById("website");
    expect(trap).toHaveAttribute("tabindex", "-1");
    expect(trap?.closest("[aria-hidden]")).not.toBeNull();
  });
});

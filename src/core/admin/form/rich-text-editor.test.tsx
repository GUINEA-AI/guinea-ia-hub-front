import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/render";
import { RichTextEditor } from "./rich-text-editor";

function renderEditor(props: Partial<React.ComponentProps<typeof RichTextEditor>> = {}) {
  const onChange = vi.fn();
  renderWithProviders(
    <>
      <span id="label">Présentation</span>
      <RichTextEditor id="description" labelledBy="label" value="" onChange={onChange} {...props} />
    </>,
  );
  return { onChange, user: userEvent.setup() };
}

const textbox = () => screen.findByRole("textbox", { name: "Présentation" });
const button = (name: string) => screen.getByRole("button", { name });
const lastHtml = (onChange: ReturnType<typeof vi.fn>) => onChange.mock.lastCall?.[0];

/** Sélectionne tout le texte de l'éditeur (Ctrl+A). */
async function selectAll(user: ReturnType<typeof userEvent.setup>, editor: HTMLElement) {
  await user.click(editor);
  await user.keyboard("{Control>}a{/Control}");
}

describe("RichTextEditor", () => {
  it("affiche le contenu dans une zone de texte nommée par son libellé", async () => {
    renderEditor({ value: "<p>Bonjour</p>", describedBy: "aide", invalid: true });

    const editor = await textbox();
    expect(editor).toHaveTextContent("Bonjour");
    expect(editor).toHaveAttribute("aria-multiline", "true");
    expect(editor).toHaveAttribute("aria-describedby", "aide");
    expect(editor).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("toolbar", { name: "Mise en forme" })).toHaveAttribute(
      "aria-controls",
      "description",
    );
  });

  it("met en forme et annonce l'état de chaque bouton", async () => {
    const { onChange, user } = renderEditor({ value: "<p>Programme</p>" });
    await textbox();

    expect(button("Titre de section")).toHaveAttribute("aria-pressed", "false");
    await user.click(button("Titre de section"));

    expect(lastHtml(onChange)).toBe("<h2>Programme</h2>");
    expect(button("Titre de section")).toHaveAttribute("aria-pressed", "true");

    await user.click(button("Sous-titre"));
    expect(lastHtml(onChange)).toBe("<h3>Programme</h3>");
    await user.click(button("Liste à puces"));
    expect(lastHtml(onChange)).toBe("<ul><li><p>Programme</p></li></ul>");
    expect(button("Liste à puces")).toHaveAttribute("aria-pressed", "true");
    await user.click(button("Liste numérotée"));
    expect(lastHtml(onChange)).toBe("<ol><li><p>Programme</p></li></ol>");
  });

  it("bascule le gras et l'italique, puis annule et rétablit", async () => {
    const { onChange, user } = renderEditor({ value: "<p>Texte</p>" });
    const editor = await textbox();

    expect(button("Annuler la dernière modification")).toHaveAttribute("aria-disabled", "true");
    await selectAll(user, editor);
    await user.click(button("Gras"));
    await user.click(button("Italique"));
    expect(lastHtml(onChange)).toBe("<p><strong><em>Texte</em></strong></p>");
    expect(button("Gras")).toHaveAttribute("aria-pressed", "true");
    expect(button("Italique")).toHaveAttribute("aria-pressed", "true");

    // Une étape à la fois : l'italique, puis le gras.
    await user.click(button("Annuler la dernière modification"));
    expect(lastHtml(onChange)).toBe("<p><strong>Texte</strong></p>");
    expect(button("Rétablir")).not.toHaveAttribute("aria-disabled");
    await user.click(button("Rétablir"));
    expect(lastHtml(onChange)).toBe("<p><strong><em>Texte</em></strong></p>");
    expect(button("Rétablir")).toHaveAttribute("aria-disabled", "true");
  });

  it("ajoute, modifie et retire un lien", async () => {
    const { onChange, user } = renderEditor({ value: "<p>Site</p>" });
    await selectAll(user, await textbox());
    const link = button("Lien");

    await user.click(link);
    expect(link).toHaveAttribute("aria-expanded", "true");
    const url = screen.getByLabelText("Adresse du lien");
    expect(url).toHaveFocus();
    await user.type(url, "https://guinea-ia.org{Enter}");

    expect(lastHtml(onChange)).toContain('href="https://guinea-ia.org"');
    expect(screen.queryByLabelText("Adresse du lien")).not.toBeInTheDocument();

    // Curseur dans le lien : le champ reprend son adresse et propose de le retirer.
    await user.click(link);
    expect(screen.getByLabelText("Adresse du lien")).toHaveValue("https://guinea-ia.org");
    await user.click(button("Retirer le lien"));
    expect(lastHtml(onChange)).toBe("<p>Site</p>");
  });

  it("vide l'adresse pour retirer le lien, Échap referme le champ", async () => {
    const { onChange, user } = renderEditor({ value: '<p><a href="https://a.org">Site</a></p>' });
    await textbox();

    await user.click(button("Lien"));
    await user.keyboard("{Escape}");
    expect(screen.queryByLabelText("Adresse du lien")).not.toBeInTheDocument();

    await user.click(button("Lien"));
    await user.clear(screen.getByLabelText("Adresse du lien"));
    await user.click(button("Appliquer"));
    expect(lastHtml(onChange)).toBe("<p>Site</p>");
  });

  it("ne garde qu'un arrêt de tabulation et circule aux flèches", async () => {
    const { user } = renderEditor();
    await textbox();
    const buttons = screen.getAllByRole("button");

    expect(buttons.filter((item) => item.tabIndex === 0)).toHaveLength(1);
    buttons[0].focus();
    await user.keyboard("{ArrowRight}");
    expect(button("Sous-titre")).toHaveFocus();
    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(button("Rétablir")).toHaveFocus();
    await user.keyboard("{Home}");
    expect(button("Titre de section")).toHaveFocus();
    await user.keyboard("{End}");
    expect(button("Rétablir")).toHaveFocus();
    expect(button("Rétablir").tabIndex).toBe(0);
    await user.keyboard("a");
    expect(button("Rétablir")).toHaveFocus();
  });

  it("renvoie une chaîne vide quand le texte est effacé", async () => {
    const { onChange, user } = renderEditor({ value: "<p>Texte</p>" });
    await selectAll(user, await textbox());

    await user.keyboard("{Backspace}");
    expect(lastHtml(onChange)).toBe("");
  });

  it("en lecture seule, n'affiche pas la barre d'outils", async () => {
    renderEditor({ value: "<p>Texte</p>", editable: false });

    expect(await textbox()).toHaveAttribute("aria-readonly", "true");
    expect(screen.queryByRole("toolbar")).not.toBeInTheDocument();
  });

  it("expose focus() et prévient de la sortie du champ", async () => {
    const ref = createRef<{ focus: () => void }>();
    const onBlur = vi.fn();
    renderEditor({ ref, onBlur });
    const editor = await textbox();

    act(() => ref.current?.focus());
    await waitFor(() => expect(editor).toHaveFocus());
    act(() => editor.blur());
    await waitFor(() => expect(onBlur).toHaveBeenCalled());
  });
});

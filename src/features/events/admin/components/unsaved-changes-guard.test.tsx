import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Link } from "@/i18n/navigation";
import { renderWithProviders } from "@/test/render";
import { leavingLink, UnsavedChangesGuard } from "./unsaved-changes-guard";

const HERE = new URL("http://localhost:3000/fr/admin/evenements/evt-1");

/** Un clic sur un lien créé pour l'occasion, avec ses attributs. */
function clickOn(
  attributes: Record<string, string>,
  init: MouseEventInit = {},
  parent = document.body,
) {
  const link = document.createElement("a");
  for (const [name, value] of Object.entries(attributes)) link.setAttribute(name, value);
  link.textContent = "Lien";
  parent.append(link);
  const event = new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...init });
  Object.defineProperty(event, "target", { value: link });
  return { event, link };
}

describe("leavingLink", () => {
  it("retient un lien interne vers une autre page", () => {
    const { event, link } = clickOn({ href: "/fr/admin/evenements" });
    expect(leavingLink(event, HERE)).toBe(link);
    expect(
      leavingLink(clickOn({ href: "/fr/admin/evenements/evt-1?onglet=2" }).event, HERE),
    ).not.toBeNull();
    expect(leavingLink(clickOn({ href: "/fr", target: "_self" }).event, HERE)).not.toBeNull();
  });

  it.each([
    ["un autre site", { href: "https://example.org/" }],
    ["un nouvel onglet", { href: "/fr/evenements/a", target: "_blank" }],
    ["un téléchargement", { href: "/fichier.csv", download: "" }],
    ["une ancre de la même page", { href: "#contenu" }],
    ["la page courante", { href: "/fr/admin/evenements/evt-1" }],
  ])("laisse passer %s", (_label, attributes) => {
    expect(leavingLink(clickOn(attributes).event, HERE)).toBeNull();
  });

  it("laisse passer les clics avec une touche, d'un autre bouton ou déjà traités", () => {
    expect(leavingLink(clickOn({ href: "/fr" }, { ctrlKey: true }).event, HERE)).toBeNull();
    expect(leavingLink(clickOn({ href: "/fr" }, { metaKey: true }).event, HERE)).toBeNull();
    expect(leavingLink(clickOn({ href: "/fr" }, { button: 1 }).event, HERE)).toBeNull();
    const { event } = clickOn({ href: "/fr" });
    event.preventDefault();
    expect(leavingLink(event, HERE)).toBeNull();
  });

  it("laisse passer les clics hors d'un lien et dans l'éditeur riche", () => {
    const editor = document.createElement("div");
    editor.setAttribute("contenteditable", "true");
    document.body.append(editor);
    expect(leavingLink(clickOn({ href: "/fr" }, {}, editor).event, HERE)).toBeNull();

    const event = new MouseEvent("click", { bubbles: true, cancelable: true });
    Object.defineProperty(event, "target", { value: document.body });
    expect(leavingLink(event, HERE)).toBeNull();
  });
});

/** Un lien du back-office (Link de next-intl) et la garde. Le test intercepte la navigation. */
function Page({ active, navigate }: Readonly<{ active: boolean; navigate: () => void }>) {
  return (
    <>
      <Link
        href="/admin/evenements"
        onClick={(event) => {
          event.preventDefault();
          navigate();
        }}
      >
        Tous les événements
      </Link>
      <UnsavedChangesGuard active={active} />
    </>
  );
}

function renderGuard(active: boolean) {
  const navigate = vi.fn();
  const view = renderWithProviders(<Page active={active} navigate={navigate} />);
  return { ...view, navigate, user: userEvent.setup() };
}

const leaveWarning = () => {
  const event = new Event("beforeunload", { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
};

describe("UnsavedChangesGuard", () => {
  it("sans modification, laisse partir sans rien demander", async () => {
    const { navigate, user } = renderGuard(false);

    await user.click(screen.getByRole("link", { name: "Tous les événements" }));

    expect(navigate).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(leaveWarning()).toBe(false);
  });

  it("retient un lien interne et propose de rester, le focus sur « Rester »", async () => {
    const { navigate, user } = renderGuard(true);

    await user.click(screen.getByRole("link", { name: "Tous les événements" }));

    const dialog = await screen.findByRole("dialog", { name: "Quitter sans enregistrer ?" });
    expect(dialog).toHaveTextContent("Vos modifications de cet événement seront perdues.");
    expect(navigate).not.toHaveBeenCalled();
    const stay = screen.getByRole("button", { name: "Rester sur la page" });
    await waitFor(() => expect(stay).toHaveFocus());

    await user.click(stay);
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    expect(navigate).not.toHaveBeenCalled();
    expect(leaveWarning()).toBe(true);
  });

  it("quitte sur confirmation, sans second avertissement", async () => {
    const { navigate, user } = renderGuard(true);

    await user.click(screen.getByRole("link", { name: "Tous les événements" }));
    await user.click(await screen.findByRole("button", { name: "Quitter sans enregistrer" }));

    expect(navigate).toHaveBeenCalledOnce();
    expect(leaveWarning()).toBe(false);
  });

  it("repart de zéro quand la page revient", async () => {
    const { navigate, rerender, user } = renderGuard(true);
    await user.click(screen.getByRole("link", { name: "Tous les événements" }));
    await user.click(await screen.findByRole("button", { name: "Quitter sans enregistrer" }));

    // Page masquée puis réaffichée par Next : l'effet se relance.
    rerender(<Page active={false} navigate={navigate} />);
    rerender(<Page active navigate={navigate} />);

    expect(leaveWarning()).toBe(true);
  });
});

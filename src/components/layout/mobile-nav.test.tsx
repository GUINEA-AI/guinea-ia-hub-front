import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { setPathname } from "@/test/pathname";
import { renderWithProviders } from "@/test/render";
import { MobileNav } from "./mobile-nav";

const items = [
  { href: "/", label: "Accueil" },
  { href: "/evenements", label: "Événements" },
];

async function openMenu(join = { href: "/rejoindre", label: "Rejoindre" }) {
  const user = userEvent.setup();
  renderWithProviders(<MobileNav items={items} join={join} />);
  const trigger = screen.getByRole("button", { name: "Ouvrir le menu" });
  await user.click(trigger);
  const dialog = await screen.findByRole("dialog", { name: "Menu" });
  return { user, trigger, dialog };
}

describe("MobileNav", () => {
  it("ouvre le menu avec les liens et le bouton Rejoindre", async () => {
    const { trigger, dialog } = await openMenu();

    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const nav = within(within(dialog).getByRole("navigation", { name: "Navigation principale" }));
    expect(nav.getAllByRole("link").map((link) => link.textContent)).toEqual([
      "Accueil",
      "Événements",
    ]);
    expect(within(dialog).getByRole("link", { name: "Rejoindre" })).toHaveAttribute(
      "href",
      "/fr/rejoindre",
    );
  });

  it("se ferme avec Échap et rend le focus au bouton", async () => {
    const { user, trigger } = await openMenu();

    await user.keyboard("{Escape}");

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("se ferme au clic sur un lien", async () => {
    const { user, dialog } = await openMenu();

    await user.click(within(dialog).getByRole("link", { name: "Événements" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("se ferme avec le bouton Fermer", async () => {
    const { user, dialog } = await openMenu();

    await user.click(within(dialog).getByRole("button", { name: "Fermer le menu" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("prend le nom de navigation et les liens exacts du back-office", async () => {
    setPathname("/fr/admin/evenements");
    const user = userEvent.setup();
    renderWithProviders(
      <MobileNav
        label="Navigation de l'administration"
        items={[
          { href: "/admin", label: "Tableau de bord", exact: true },
          { href: "/admin/evenements", label: "Événements" },
        ]}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Ouvrir le menu" }));

    const nav = within(
      await screen.findByRole("navigation", { name: "Navigation de l'administration" }),
    );
    expect(nav.getByRole("link", { name: "Tableau de bord" })).not.toHaveAttribute("aria-current");
    expect(nav.getByRole("link", { name: "Événements" })).toHaveAttribute("aria-current", "page");
  });

  it("n'affiche pas Rejoindre si le module est inactif", async () => {
    const user = userEvent.setup();
    renderWithProviders(<MobileNav items={items} />);
    await user.click(screen.getByRole("button", { name: "Ouvrir le menu" }));

    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).queryByRole("link", { name: "Rejoindre" })).not.toBeInTheDocument();
  });
});

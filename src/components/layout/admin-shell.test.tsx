import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { logout } from "@/core/auth/actions";
import { makeUser } from "@/test/auth";
import { setPathname } from "@/test/pathname";
import { renderWithProviders } from "@/test/render";
import { AdminShell } from "./admin-shell";

vi.mock("@/core/auth/actions", () => ({ logout: vi.fn() }));

function renderShell(user = makeUser()) {
  renderWithProviders(
    <AdminShell user={user}>
      <h1>Contenu</h1>
    </AdminShell>,
  );
}

describe("AdminShell", () => {
  it("construit la barre latérale selon les permissions et marque la page courante", () => {
    setPathname("/fr/admin/evenements");
    renderShell();

    const nav = within(screen.getByRole("navigation", { name: "Navigation de l'administration" }));
    const links = nav.getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/fr/admin",
      "/fr/admin/evenements",
    ]);
    expect(nav.getByRole("link", { name: "Événements" })).toHaveAttribute("aria-current", "page");
    expect(nav.getByRole("link", { name: "Tableau de bord" })).not.toHaveAttribute("aria-current");
  });

  it("n'affiche pas les événements sans events:read", () => {
    renderShell(makeUser({ permissions: ["dashboard:read"] }));

    const nav = within(screen.getByRole("navigation", { name: "Navigation de l'administration" }));
    expect(nav.queryByRole("link", { name: "Événements" })).not.toBeInTheDocument();
  });

  it("affiche l'utilisateur, le thème, le lien vers le site et le contenu", () => {
    renderShell();

    const header = within(screen.getByRole("banner"));
    expect(header.getByText("Aïssatou Diallo")).toBeInTheDocument();
    expect(header.getByText("Éditeur")).toBeInTheDocument();
    expect(header.getByRole("link", { name: "Voir le site" })).toHaveAttribute("href", "/fr");
    expect(header.getByRole("button", { name: "Changer de thème" })).toBeInTheDocument();
    expect(header.getByRole("button", { name: "Ouvrir le menu" })).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveTextContent("Contenu");
    expect(screen.getByRole("link", { name: "Aller au contenu" })).toHaveAttribute(
      "href",
      "#contenu",
    );
  });

  it("déconnecte avec le bouton Se déconnecter", async () => {
    renderShell();

    await userEvent.click(screen.getByRole("button", { name: "Se déconnecter" }));

    await waitFor(() => expect(logout).toHaveBeenCalledWith("fr", expect.any(FormData)));
  });
});

import { act, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/render";
import messages from "../../../messages/fr.json";
import { AdminSidebar, type AdminNavSection } from "./admin-sidebar";

const sections: AdminNavSection[] = [
  {
    title: "Vue d'ensemble",
    items: [{ href: "/admin", label: "Tableau de bord", icon: "dashboard", exact: true }],
  },
  {
    title: "Contenus",
    items: [{ href: "/admin/evenements", label: "Événements", icon: "events" }],
  },
];

function renderSidebar() {
  renderWithProviders(<AdminSidebar sections={sections} />);
  return within(screen.getByRole("navigation", { name: "Navigation de l'administration" }));
}

describe("AdminSidebar", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("est dépliée au rendu serveur, quelle que soit la préférence", () => {
    localStorage.setItem("gia-admin-sidebar", "collapsed");

    const html = renderToString(
      <NextIntlClientProvider locale="fr" messages={messages}>
        <AdminSidebar sections={sections} />
      </NextIntlClientProvider>,
    );

    expect(html).toContain("Réduire le menu");
    expect(html).toContain("Vue d&#x27;ensemble");
  });

  it("replie et déplie une rubrique", async () => {
    const nav = renderSidebar();
    const toggle = nav.getByRole("button", { name: "Contenus" });

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(nav.queryByRole("link", { name: "Événements" })).not.toBeInTheDocument();

    await userEvent.click(toggle);
    expect(nav.getByRole("link", { name: "Événements" })).toBeVisible();
  });

  it("se réduit aux icônes, garde les noms accessibles et s'en souvient", async () => {
    const nav = renderSidebar();

    await userEvent.click(screen.getByRole("button", { name: "Réduire le menu" }));

    expect(localStorage.getItem("gia-admin-sidebar")).toBe("collapsed");
    expect(nav.queryByRole("button", { name: "Contenus" })).not.toBeInTheDocument();
    expect(nav.getByRole("link", { name: "Événements" })).toHaveAttribute("title", "Événements");
    expect(screen.getByRole("link", { name: "Guinea AI (accueil)" })).toHaveAttribute(
      "href",
      "/fr",
    );

    await userEvent.click(screen.getByRole("button", { name: "Déplier le menu" }));
    expect(localStorage.getItem("gia-admin-sidebar")).toBe("expanded");
    expect(nav.getByRole("link", { name: "Événements" })).not.toHaveAttribute("title");
  });

  it("suit un changement fait dans un autre onglet", () => {
    renderSidebar();

    localStorage.setItem("gia-admin-sidebar", "collapsed");
    act(() => {
      globalThis.dispatchEvent(new StorageEvent("storage"));
    });

    expect(screen.getByRole("button", { name: "Déplier le menu" })).toBeInTheDocument();
  });

  it("fonctionne sans stockage, le temps de la page", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("bloqué");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("bloqué");
    });
    renderSidebar();

    await userEvent.click(screen.getByRole("button", { name: "Réduire le menu" }));
    expect(screen.getByRole("button", { name: "Déplier le menu" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Déplier le menu" }));
    expect(screen.getByRole("button", { name: "Réduire le menu" })).toBeInTheDocument();
  });
});

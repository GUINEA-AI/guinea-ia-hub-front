import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeUser } from "@/test/auth";
import { makeEventAdminPayload } from "@/test/factories";
import { renderWithProviders } from "@/test/render";
import { parseAdminEventsQuery } from "../query";
import { eventAdminSchema, type EventAdmin } from "../schema";
import { AdminEvents } from "./admin-events";

const EDITOR = makeUser();
const MANAGER = makeUser({ permissions: ["dashboard:read", "events:read"] });

function makeEvent(overrides: Parameters<typeof makeEventAdminPayload>[0] = {}): EventAdmin {
  return eventAdminSchema.parse(makeEventAdminPayload(overrides));
}

type RenderOptions = {
  user?: typeof EDITOR;
  params?: Record<string, string>;
  items?: EventAdmin[];
  total?: number;
};

function renderList({
  user = EDITOR,
  params = {},
  items = [],
  total = items.length,
}: RenderOptions) {
  const query = parseAdminEventsQuery(params);
  return renderWithProviders(
    <AdminEvents
      user={user}
      query={query}
      events={{ items, total, page: query.page, pageSize: 20 }}
    />,
  );
}

const table = () => screen.getByRole("table", { name: /Événements, page/ });
const cards = () => screen.getByRole("list", { name: /Événements, page/ });

describe("AdminEvents", () => {
  it("présente la page et propose de créer un événement à qui peut écrire", () => {
    renderList({ items: [makeEvent()] });

    expect(screen.getByRole("heading", { level: 1, name: "Événements" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Nouvel événement" })).toHaveAttribute(
      "href",
      "/fr/admin/evenements/nouveau",
    );
  });

  it("n'affiche pas le bouton de création au Gestionnaire", () => {
    renderList({ user: MANAGER, items: [makeEvent()] });
    expect(screen.queryByRole("link", { name: "Nouvel événement" })).not.toBeInTheDocument();
  });

  it("affiche chaque événement avec sa date, sa catégorie et son statut en toutes lettres", () => {
    const event = makeEvent({ id: "evt-1", title: "Atelier IA", status: "Dépublié" });
    renderList({ items: [event], total: 1 });

    expect(screen.getByText("1 événement")).toBeVisible();
    const row = within(table()).getByRole("row", { name: /Atelier IA/ });
    expect(within(row).getByRole("link", { name: "Atelier IA" })).toHaveAttribute(
      "href",
      "/fr/admin/evenements/evt-1",
    );
    expect(row).toHaveTextContent("5 décembre 2026 à 09h30");
    expect(row).toHaveTextContent("Atelier");
    expect(row).toHaveTextContent("Dépublié");

    const card = within(cards()).getByRole("listitem");
    expect(card).toHaveTextContent("5 décembre 2026 à 09h30 · Atelier");
    expect(card).toHaveTextContent("Dépublié");
  });

  it("ne propose la fiche publique que pour un événement publié", () => {
    const published = makeEvent({ title: "En ligne", slug: "en-ligne", status: "Publié" });
    renderList({ items: [published, makeEvent({ title: "Brouillon" })] });

    const links = within(table()).getAllByRole("link", { name: /Voir sur le site/ });
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAccessibleName("Voir sur le site : En ligne (nouvel onglet)");
    expect(links[0]).toHaveAttribute("href", "/fr/evenements/en-ligne");
    expect(links[0]).toHaveAttribute("target", "_blank");
    expect(within(cards()).getAllByRole("link", { name: /Voir sur le site/ })).toHaveLength(1);
  });

  it("filtre par statut et par période avec des liens qui gardent les autres filtres", () => {
    renderList({ params: { statut: "brouillon", q: "IA" }, items: [makeEvent()] });

    const statuses = screen.getByRole("navigation", { name: "Filtrer par statut" });
    expect(within(statuses).getByRole("link", { name: "Brouillons" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(statuses).getByRole("link", { name: "Tous" })).toHaveAttribute(
      "href",
      "/fr/admin/evenements?q=IA",
    );

    const periods = screen.getByRole("navigation", { name: "Période" });
    expect(within(periods).getByRole("link", { name: "Toutes les dates" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(periods).getByRole("link", { name: "Passés" })).toHaveAttribute(
      "href",
      "/fr/admin/evenements?statut=brouillon&periode=passes&q=IA",
    );
  });

  it("recherche avec un formulaire GET qui garde le statut et la période", () => {
    const { container } = renderList({ params: { statut: "publie", periode: "a-venir", q: "IA" } });

    const search = screen.getByRole("search");
    expect(within(search).getByRole("searchbox", { name: "Rechercher" })).toHaveValue("IA");
    const hidden = Object.fromEntries(
      [...container.querySelectorAll<HTMLInputElement>("input[type=hidden]")].map((input) => [
        input.name,
        input.value,
      ]),
    );
    expect(hidden).toEqual({ statut: "publie", periode: "a-venir" });
  });

  it("pagine en gardant les filtres", () => {
    renderList({ params: { statut: "archive", page: "2" }, items: [makeEvent()], total: 45 });

    expect(screen.getByRole("link", { name: "Page suivante" })).toHaveAttribute(
      "href",
      "/fr/admin/evenements?statut=archive&page=3",
    );
  });

  it("propose d'effacer les filtres quand ils ne donnent rien", () => {
    renderList({ params: { periode: "passes" } });

    expect(screen.getByText("Aucun événement pour ces filtres.")).toBeVisible();
    expect(screen.getByRole("link", { name: "Effacer les filtres" })).toHaveAttribute(
      "href",
      "/fr/admin/evenements",
    );
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("invite à créer le premier événement, ou l'annonce au Gestionnaire", () => {
    const { unmount } = renderList({});
    expect(screen.getByText("Créez votre premier événement.")).toBeVisible();
    expect(screen.getAllByRole("link", { name: "Nouvel événement" })).toHaveLength(2);
    unmount();

    renderList({ user: MANAGER });
    expect(screen.getByText("Aucun événement pour le moment.")).toBeVisible();
    expect(screen.queryByRole("link", { name: "Nouvel événement" })).not.toBeInTheDocument();
  });
});

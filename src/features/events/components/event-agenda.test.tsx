import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeEvent } from "@/test/factories";
import { renderWithProviders } from "@/test/render";
import { EventAgenda } from "./event-agenda";

describe("EventAgenda", () => {
  it("affiche les événements avec les cartes de l'accueil, chacune vers sa fiche", () => {
    renderWithProviders(
      <EventAgenda
        period="past"
        events={[
          makeEvent({ slug: "atelier", title: "Atelier" }),
          makeEvent({ slug: "webinaire", title: "Webinaire" }),
        ]}
      />,
    );

    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "Atelier",
      "Webinaire",
    ]);
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "/fr/evenements/atelier",
      "/fr/evenements/webinaire",
    ]);
  });

  it("renvoie vers les événements passés quand rien n'est programmé", () => {
    renderWithProviders(<EventAgenda period="upcoming" events={[]} />);

    expect(screen.getByText("Aucun événement à venir pour le moment.")).toBeVisible();
    expect(screen.getByRole("link", { name: "Voir les événements passés" })).toHaveAttribute(
      "href",
      "/fr/evenements?periode=passes",
    );
  });

  it("affiche un état vide sans action pour les événements passés", () => {
    renderWithProviders(<EventAgenda period="past" events={[]} />);

    expect(screen.getByText("Aucun événement passé pour le moment.")).toBeVisible();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

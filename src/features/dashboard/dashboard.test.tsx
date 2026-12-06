import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeUser } from "@/test/auth";
import { renderWithProviders } from "@/test/render";
import { Dashboard } from "./dashboard";

describe("Dashboard", () => {
  it("salue l'utilisateur et propose les raccourcis d'un Éditeur", () => {
    renderWithProviders(<Dashboard user={makeUser()} />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Bonjour, Aïssatou Diallo" }),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Nouvel événement" })).toHaveAttribute(
      "href",
      "/fr/admin/evenements/nouveau",
    );
    expect(screen.getByRole("link", { name: "Voir les événements" })).toHaveAttribute(
      "href",
      "/fr/admin/evenements",
    );
  });

  it("ne propose pas la création au Gestionnaire, en lecture seule", () => {
    renderWithProviders(
      <Dashboard
        user={makeUser({ role: "Gestionnaire", permissions: ["dashboard:read", "events:read"] })}
      />,
    );

    expect(screen.queryByRole("link", { name: "Nouvel événement" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voir les événements" })).toBeInTheDocument();
  });
});

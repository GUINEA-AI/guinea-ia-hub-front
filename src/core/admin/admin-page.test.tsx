import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { AdminFeedback, AdminPageHeader } from "./admin-page";

describe("AdminPageHeader", () => {
  it("affiche le retour, le titre, la description et l'action", () => {
    renderWithProviders(
      <AdminPageHeader
        title="Équipe"
        description="Les membres affichés."
        back={{ href: "/admin", label: "Retour" }}
        action={<button type="button">Nouveau</button>}
      />,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Équipe" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Retour" })).toHaveAttribute("href", "/fr/admin");
    expect(screen.getByText("Les membres affichés.")).toBeVisible();
    expect(screen.getByRole("button", { name: "Nouveau" })).toBeVisible();
  });

  it("n'affiche que le titre quand le reste manque", () => {
    renderWithProviders(<AdminPageHeader title="Paramètres" />);

    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

describe("AdminFeedback", () => {
  it("garde une région vide, puis annonce un succès ou une erreur", () => {
    const { rerender } = renderWithProviders(<AdminFeedback state={{}} />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();

    rerender(<AdminFeedback state={{ ok: true, message: "Enregistré." }} />);
    expect(screen.getByText("Enregistré.")).toHaveClass("border-primary");

    rerender(<AdminFeedback state={{ ok: false, message: "Refusé." }} />);
    expect(screen.getByText("Refusé.")).toHaveClass("text-destructive");
  });
});

import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { RegistrationAction } from "./registration-action";

const URL_INSCRIPTION = "https://example.com/inscriptions/atelier";

describe("RegistrationAction", () => {
  it("ouvre le formulaire de l'organisateur dans un nouvel onglet", () => {
    renderWithProviders(<RegistrationAction isPast={false} registrationUrl={URL_INSCRIPTION} />);

    const link = screen.getByRole("link", { name: "S'inscrire (nouvel onglet)" });
    expect(link).toHaveAttribute("href", URL_INSCRIPTION);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("annonce l'ouverture prochaine des inscriptions, sans bouton", () => {
    renderWithProviders(<RegistrationAction isPast={false} registrationUrl={null} />);

    expect(screen.getByText("Les inscriptions ne sont pas encore ouvertes.")).toBeVisible();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("indique qu'un événement passé est terminé, même avec un lien", () => {
    renderWithProviders(<RegistrationAction isPast registrationUrl={URL_INSCRIPTION} />);

    expect(screen.getByText("Cet événement a déjà eu lieu.")).toBeVisible();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

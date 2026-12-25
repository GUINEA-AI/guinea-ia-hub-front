import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeEvent } from "@/test/factories";
import { renderWithProviders } from "@/test/render";
import { RegistrationAction } from "./registration-action";

const URL_INSCRIPTION = "https://example.com/inscriptions/atelier";

const open = makeEvent({
  isPast: false,
  canRegister: true,
  registrationMode: "external",
  registrationUrl: URL_INSCRIPTION,
});

function expectNoAction() {
  expect(screen.queryByRole("link")).not.toBeInTheDocument();
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
}

describe("RegistrationAction", () => {
  it("ouvre le formulaire de l'organisateur dans un nouvel onglet", () => {
    renderWithProviders(<RegistrationAction event={open} />);

    const link = screen.getByRole("link", { name: "S'inscrire (nouvel onglet)" });
    expect(link).toHaveAttribute("href", URL_INSCRIPTION);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it.each([
    [
      "le formulaire interne est fermé",
      { registrationMode: "internal" as const, canRegister: false },
    ],
    ["le lien externe manque", { registrationUrl: null }],
    ["le backend ferme les inscriptions", { canRegister: false }],
  ])("annonce l'ouverture prochaine des inscriptions quand %s", (_, override) => {
    renderWithProviders(<RegistrationAction event={{ ...open, ...override }} />);

    expect(screen.getByText("Les inscriptions ne sont pas encore ouvertes.")).toBeVisible();
    expectNoAction();
  });

  it("mène au formulaire du site sous la présentation", () => {
    renderWithProviders(
      <RegistrationAction
        event={{ ...open, registrationMode: "internal", registrationUrl: null }}
      />,
    );

    expect(screen.getByRole("link", { name: "S'inscrire" })).toHaveAttribute(
      "href",
      "#inscription",
    );
  });

  it("annonce un événement complet", () => {
    renderWithProviders(
      <RegistrationAction
        event={{ ...open, registrationMode: "internal", canRegister: false, remainingPlaces: 0 }}
      />,
    );

    expect(screen.getByText("Cet événement est complet.")).toBeVisible();
    expectNoAction();
  });

  it("indique qu'aucune inscription n'est demandée", () => {
    renderWithProviders(
      <RegistrationAction event={{ ...open, registrationMode: "none", canRegister: false }} />,
    );

    expect(screen.getByText("Aucune inscription n'est demandée pour cet événement.")).toBeVisible();
    expectNoAction();
  });

  it("indique qu'un événement passé est terminé, même avec un lien", () => {
    renderWithProviders(<RegistrationAction event={{ ...open, isPast: true }} />);

    expect(screen.getByText("Cet événement a déjà eu lieu.")).toBeVisible();
    expectNoAction();
  });
});

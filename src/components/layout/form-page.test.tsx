import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { FormPage } from "./form-page";

describe("FormPage", () => {
  it("pose l'en-tête, l'encadré et le formulaire", () => {
    renderWithProviders(
      <FormPage title="Contact" description="Écrivez-nous." aside={<aside>Coordonnées</aside>}>
        <form aria-label="Formulaire" />
      </FormPage>,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Contact" })).toBeInTheDocument();
    expect(screen.getByText("Coordonnées")).toBeInTheDocument();
    expect(screen.getByRole("form", { name: "Formulaire" })).toBeInTheDocument();
  });
});

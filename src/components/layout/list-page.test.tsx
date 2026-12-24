import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { ListPage } from "./list-page";

describe("ListPage", () => {
  it("pose l'en-tête, avec le squelette en attendant la liste", () => {
    renderWithProviders(
      <ListPage title="Actualités" description="Ce qui se passe." fallback={<p>Chargement</p>}>
        <p>La liste</p>
      </ListPage>,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Actualités" })).toBeInTheDocument();
    expect(screen.getByText("Ce qui se passe.")).toBeInTheDocument();
    expect(screen.getByText("Chargement")).toBeInTheDocument();
  });
});

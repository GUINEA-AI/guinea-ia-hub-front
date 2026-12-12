import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithProviders } from "@/test/render";
import { AsyncSection } from "./async-section";
import { SectionError, SectionErrorBoundary } from "./section-error";

const TITLE = "Cette section n'a pas pu être chargée.";

function Broken(): React.ReactNode {
  throw new Error("API en panne");
}

describe("SectionError", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("affiche un encart avec « Réessayer », qui relance le chargement", async () => {
    const retry = vi.fn();
    renderWithProviders(<SectionError variant="block" error={new Error("x")} retry={retry} />);

    expect(screen.getByRole("alert")).toHaveTextContent(TITLE);
    await userEvent.click(screen.getByRole("button", { name: "Réessayer" }));
    expect(retry).toHaveBeenCalledOnce();
  });

  it("tient sur une ligne en variante inline", () => {
    renderWithProviders(<SectionError variant="inline" error={new Error("x")} retry={vi.fn()} />);

    expect(screen.getByRole("alert")).toHaveTextContent(TITLE);
    expect(screen.queryByText(/Le reste de la page/)).not.toBeInTheDocument();
  });

  it("n'affiche rien en variante hidden, mais journalise l'erreur", () => {
    const error = new Error("x");
    renderWithProviders(<SectionError variant="hidden" error={error} retry={vi.fn()} />);

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(console.error).toHaveBeenCalledWith(error);
  });
});

describe("SectionErrorBoundary", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("garde l'erreur dans sa section : les sections voisines restent affichées", () => {
    renderWithProviders(
      <>
        <section>Événements à venir</section>
        <SectionErrorBoundary>
          <Broken />
        </SectionErrorBoundary>
      </>,
    );

    expect(screen.getByText("Événements à venir")).toBeVisible();
    expect(screen.getByRole("alert")).toHaveTextContent(TITLE);
  });

  it("affiche ses enfants quand tout va bien", () => {
    renderWithProviders(
      <AsyncSection fallback={<p>Chargement</p>}>
        <p>Contenu</p>
      </AsyncSection>,
    );

    expect(screen.getByText("Contenu")).toBeVisible();
  });

  it("transmet la variante demandée par AsyncSection", () => {
    renderWithProviders(
      <AsyncSection fallback={null} onError="hidden">
        <Broken />
      </AsyncSection>,
    );

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(console.error).toHaveBeenCalled();
  });
});

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EventDescription, toParagraphs } from "./event-description";

describe("toParagraphs", () => {
  it("sépare les paragraphes sur les lignes vides, même avec des espaces", () => {
    expect(toParagraphs("Premier.\n\nDeuxième.\r\n\r\nTroisième.\n  \nQuatrième.")).toEqual([
      "Premier.",
      "Deuxième.",
      "Troisième.",
      "Quatrième.",
    ]);
  });

  it("garde un simple retour à la ligne dans son paragraphe et ignore les blocs vides", () => {
    expect(toParagraphs("\n\nLigne 1\nLigne 2\n\n\n\n")).toEqual(["Ligne 1\nLigne 2"]);
  });
});

describe("EventDescription", () => {
  it("affiche un paragraphe par bloc", () => {
    render(<EventDescription text={"Introduction.\n\nDéroulé."} />);

    expect(screen.getByText("Introduction.").tagName).toBe("P");
    expect(screen.getByText("Déroulé.").tagName).toBe("P");
  });
});

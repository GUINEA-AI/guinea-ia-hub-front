import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EventDescription } from "./event-description";

describe("EventDescription", () => {
  it("affiche le HTML nettoyé par le backend", () => {
    render(
      <EventDescription
        html={'<p>Introduction.</p><ul><li>Déroulé</li></ul><a href="/x">Lien</a>'}
      />,
    );

    expect(screen.getByText("Introduction.").tagName).toBe("P");
    expect(screen.getByRole("listitem")).toHaveTextContent("Déroulé");
    expect(screen.getByRole("link", { name: "Lien" })).toHaveAttribute("href", "/x");
  });
});

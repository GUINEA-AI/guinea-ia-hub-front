import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RichText, isBlankHtml } from "./rich-text";

describe("RichText", () => {
  it("affiche le HTML nettoyé par le backend", () => {
    render(
      <RichText html={'<p>Introduction.</p><ul><li>Déroulé</li></ul><a href="/x">Lien</a>'} />,
    );

    expect(screen.getByText("Introduction.").tagName).toBe("P");
    expect(screen.getByRole("listitem")).toHaveTextContent("Déroulé");
    expect(screen.getByRole("link", { name: "Lien" })).toHaveAttribute("href", "/x");
  });
});

describe("isBlankHtml", () => {
  it.each([[null], [""], ["<p></p>"], ["<p> &nbsp; </p>"]])("considère %j comme vide", (html) => {
    expect(isBlankHtml(html)).toBe(true);
  });

  it("garde un HTML qui contient du texte", () => {
    expect(isBlankHtml("<p>Notre vision</p>")).toBe(false);
  });
});

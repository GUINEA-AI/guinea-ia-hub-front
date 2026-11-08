import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { Logo } from "./logo";

describe("Logo", () => {
  it("renvoie vers l'accueil, avec le nom et le slogan", () => {
    const { container } = renderWithProviders(<Logo />);

    const link = screen.getByRole("link", { name: "Guinea IA, retour à l'accueil" });
    expect(link).toHaveAttribute("href", "/fr");
    expect(link).toHaveTextContent("Guinea IACommunauté IA · Guinée");
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("rect")).toHaveAttribute("fill", "var(--primary)");
  });

  it("s'adapte aux fonds sombres et accepte une autre destination", () => {
    const { container } = renderWithProviders(<Logo variant="on-dark" href="/admin" />);

    expect(screen.getByRole("link")).toHaveAttribute("href", "/fr/admin");
    expect(screen.getByText("Guinea IA")).toHaveClass("text-white");
    expect(screen.getByText("Communauté IA · Guinée")).toHaveClass("text-hero-muted");
    expect(container.querySelector("rect")).not.toHaveAttribute("fill", "var(--primary)");
  });
});

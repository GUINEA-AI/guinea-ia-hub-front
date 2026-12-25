import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { Cover } from "./cover";

const UPLOADED = "http://localhost:8000/media/2026/12/a1b2-medium.webp";

describe("Cover", () => {
  it("affiche l'image envoyée en trois tailles, avec son étiquette", () => {
    const { container } = renderWithProviders(
      <Cover imageUrl={UPLOADED} slug="atelier" label="Atelier" sizes="100vw" />,
    );

    const image = container.querySelector("img");
    expect(image).toHaveAttribute("src", UPLOADED);
    expect(image).toHaveAttribute("srcset", expect.stringContaining("a1b2-large.webp 1600w"));
    expect(image).toHaveAttribute("sizes", "100vw");
    expect(image).toHaveAttribute("loading", "lazy");
    expect(image).toHaveAttribute("alt", "");
    expect(screen.getByText("Atelier")).toBeVisible();
    expect(container.querySelector("linearGradient")).not.toBeInTheDocument();
  });

  it("charge tout de suite l'image du haut de page", () => {
    const { container } = renderWithProviders(
      <Cover imageUrl="https://cdn.example.org/a.jpg" slug="atelier" sizes="100vw" priority />,
    );

    const image = container.querySelector("img");
    expect(image).toHaveAttribute("loading", "eager");
    expect(image).toHaveAttribute("fetchpriority", "high");
    expect(image).not.toHaveAttribute("srcset");
  });

  it("génère une couverture sans image", () => {
    const { container } = renderWithProviders(
      <Cover imageUrl={null} slug="atelier" label="Atelier" sizes="100vw" />,
    );

    expect(container.querySelector("img")).not.toBeInTheDocument();
    expect(container.querySelector("linearGradient")).toBeInTheDocument();
    expect(screen.getByText("Atelier")).toBeVisible();
  });
});

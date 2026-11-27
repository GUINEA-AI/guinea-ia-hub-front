import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GeneratedCover } from "./generated-cover";

function gradientIds(container: HTMLElement) {
  return [...container.querySelectorAll("linearGradient")].map((gradient) => gradient.id);
}

describe("GeneratedCover", () => {
  it("dessine un dégradé décoratif et affiche le libellé", () => {
    const { container } = render(<GeneratedCover hue={340} label="Événements" />);

    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelectorAll("stop")[1]).toHaveAttribute("stop-color", "hsl(10 50% 34%)");
    expect(container.querySelectorAll("circle")).toHaveLength(14);
    expect(container.querySelectorAll("line")).toHaveLength(8);
    expect(screen.getByText("Événements")).toBeVisible();
  });

  it("donne un identifiant unique à chaque dégradé, même à teinte et graine égales", () => {
    const { container } = render(
      <>
        <GeneratedCover hue={150} seed={2} />
        <GeneratedCover hue={150} seed={2} />
      </>,
    );

    const [first, second] = gradientIds(container);
    expect(first).not.toBe(second);
    expect(container.querySelector("rect")).toHaveAttribute("fill", `url(#${first})`);
  });

  it("place les points selon la graine", () => {
    const { container: a } = render(<GeneratedCover hue={150} seed={1} />);
    const { container: b } = render(<GeneratedCover hue={150} seed={2} />);

    expect(a.querySelector("circle")?.getAttribute("cx")).not.toBe(
      b.querySelector("circle")?.getAttribute("cx"),
    );
  });
});

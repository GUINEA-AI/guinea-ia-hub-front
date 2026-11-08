import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ToneBadge, type Tone } from "./tone-badge";

const TONE_CLASSES: Record<Tone, string> = {
  neutral: "bg-secondary",
  green: "bg-accent",
  gold: "bg-gold-soft",
  blue: "bg-blue-soft",
  red: "bg-red-soft",
  solid: "text-white",
};

describe("ToneBadge", () => {
  it("est neutre par défaut", () => {
    render(<ToneBadge>Meetup</ToneBadge>);

    expect(screen.getByText("Meetup")).toHaveClass("bg-secondary");
    expect(screen.getByText("Meetup")).not.toHaveClass("bg-primary");
  });

  it.each(Object.entries(TONE_CLASSES))("applique le ton %s", (tone, className) => {
    render(<ToneBadge tone={tone as Tone}>Atelier</ToneBadge>);

    expect(screen.getByText("Atelier")).toHaveClass(className);
  });
});

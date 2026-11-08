import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { AssistantSlot } from "./assistant-slot";
import { FlagStrip } from "./flag-strip";
import { MAIN_CONTENT_ID, SkipLink } from "./skip-link";

describe("SkipLink", () => {
  it("pointe vers le contenu principal", () => {
    renderWithProviders(<SkipLink />);

    expect(screen.getByRole("link", { name: "Aller au contenu" })).toHaveAttribute(
      "href",
      `#${MAIN_CONTENT_ID}`,
    );
  });
});

describe("FlagStrip", () => {
  it("affiche les trois couleurs du drapeau, masquées aux lecteurs d'écran", () => {
    const { container } = render(<FlagStrip />);

    const strip = container.firstElementChild;
    expect(strip).toHaveAttribute("aria-hidden", "true");
    expect([...(strip?.children ?? [])].map((stripe) => stripe.classList[1])).toEqual([
      "bg-flag-red",
      "bg-flag-yellow",
      "bg-flag-green",
    ]);
  });
});

describe("AssistantSlot", () => {
  it("réserve un emplacement vide pour la Phase 2", () => {
    const { container } = render(<AssistantSlot />);

    expect(container.querySelector("#assistant")).toBeEmptyDOMElement();
  });
});

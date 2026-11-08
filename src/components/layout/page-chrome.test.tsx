import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { AssistantSlot } from "./assistant-slot";
import { FlagStrip } from "./flag-strip";
import { PublicShell } from "./public-shell";
import { MAIN_CONTENT_ID, SkipLink } from "./skip-link";

describe("PublicShell", () => {
  it("place le lien d'évitement en premier, puis le header, le contenu et le footer", () => {
    renderWithProviders(
      <PublicShell>
        <h1>Page</h1>
      </PublicShell>,
    );

    const main = screen.getByRole("main");
    expect(main).toHaveAttribute("id", MAIN_CONTENT_ID);
    expect(main).toHaveTextContent("Page");
    expect(screen.getAllByRole("link")[0]).toHaveTextContent("Aller au contenu");
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
  });
});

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

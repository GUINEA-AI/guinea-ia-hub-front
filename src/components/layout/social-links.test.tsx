import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { getEnabledChannels } from "@/config/channels";
import { renderWithProviders } from "@/test/render";
import { SocialLinks } from "./social-links";

vi.mock("@/config/channels", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/config/channels")>();
  return { ...actual, getEnabledChannels: vi.fn(actual.getEnabledChannels) };
});

describe("SocialLinks", () => {
  it("affiche le logo de chaque canal activé, ouvert dans un nouvel onglet", () => {
    renderWithProviders(<SocialLinks />);

    expect(screen.getByRole("heading", { name: "Nous suivre" })).toBeVisible();
    const links = screen.getAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual([
      "LinkedIn (nouvel onglet)",
      "Hugging Face (nouvel onglet)",
      "Zindi (nouvel onglet)",
      "Facebook (nouvel onglet)",
    ]);
    expect(links[0]).toHaveAttribute("href", "https://linkedin.com/company/guinea-ai");
    expect(links[0]).toHaveAttribute("target", "_blank");
    expect(links[0]).toHaveAttribute("rel", "noopener noreferrer");
    expect(links[0]).toHaveClass("hover:bg-[#0a66c2]", "hover:text-white");
    // Fond jaune : l'icône reste sombre au survol.
    expect(links[1]).toHaveClass("hover:bg-[#ffd21e]", "hover:text-[#1f2937]");
    for (const link of links) {
      expect(link.querySelector("svg path")?.getAttribute("d")).toBeTruthy();
    }
    expect(links[2].querySelector("svg")).toHaveAttribute("viewBox", "0 0 79 64");
  });

  it("n'affiche rien sans canal activé", () => {
    vi.mocked(getEnabledChannels).mockReturnValueOnce([]);

    renderWithProviders(<SocialLinks />);

    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

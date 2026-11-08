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
      "WhatsApp (nouvel onglet)",
      "LinkedIn (nouvel onglet)",
      "Facebook (nouvel onglet)",
      "YouTube (nouvel onglet)",
    ]);
    expect(links[0]).toHaveAttribute("href", "https://www.whatsapp.com/");
    expect(links[0]).toHaveAttribute("target", "_blank");
    expect(links[0]).toHaveAttribute("rel", "noopener noreferrer");
    expect(links[0].querySelector("svg path")?.getAttribute("d")).toBeTruthy();
    expect(links[0]).toHaveClass("hover:bg-[#25d366]", "hover:text-white");
    expect(links[3]).toHaveClass("hover:bg-[#ff0000]");
  });

  it("n'affiche rien sans canal activé", () => {
    vi.mocked(getEnabledChannels).mockReturnValueOnce([]);

    renderWithProviders(<SocialLinks />);

    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});

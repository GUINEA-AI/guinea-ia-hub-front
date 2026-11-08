import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { ThemeToggle } from "./theme-toggle";

async function openMenu() {
  const user = userEvent.setup();
  renderWithProviders(<ThemeToggle />);
  await user.click(screen.getByRole("button", { name: "Changer de thème" }));
  await screen.findByRole("menu");
  return user;
}

describe("ThemeToggle", () => {
  it("propose les trois thèmes, clair coché par défaut", async () => {
    await openMenu();

    expect(screen.getByRole("menuitemradio", { name: "Clair" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(screen.getByRole("menuitemradio", { name: "Sombre" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
    expect(screen.getByRole("menuitemradio", { name: "Système" })).toBeInTheDocument();
  });

  it("passe en sombre et mémorise le choix", async () => {
    const user = await openMenu();

    await user.click(screen.getByRole("menuitemradio", { name: "Sombre" }));

    expect(document.documentElement).toHaveClass("dark");
    expect(localStorage.getItem("theme")).toBe("dark");
  });
});

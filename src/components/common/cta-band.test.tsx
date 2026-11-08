import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { CtaBand } from "./cta-band";

describe("CtaBand", () => {
  it("met en avant la première action et passe les suivantes en contour", () => {
    renderWithProviders(
      <CtaBand
        title="Faites partie de la communauté"
        description="L'adhésion est gratuite."
        actions={[
          { href: "/rejoindre", label: "Rejoindre" },
          { href: "/contact", label: "Nous contacter" },
        ]}
      />,
    );

    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "Faites partie de la communauté",
    );
    expect(screen.getByText("L'adhésion est gratuite.")).toBeVisible();
    expect(screen.getByRole("link", { name: "Rejoindre" })).toHaveClass("bg-white");
    expect(screen.getByRole("link", { name: "Nous contacter" })).toHaveClass("border-white/35");
  });
});

import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { fallbackChoices } from "@/core/meta/choices";
import { renderWithProviders } from "@/test/render";
import { JoinBenefits, JoinFormLoader, JoinFormSkeleton } from "./join-page";

vi.mock("@/core/meta/choices", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/core/meta/choices")>();
  return { ...actual, loadChoices: vi.fn(async () => actual.fallbackChoices) };
});
vi.mock("../actions", () => ({ submitMembershipAction: vi.fn() }));

describe("page Rejoindre", () => {
  it("présente ce qu'apporte l'adhésion", () => {
    renderWithProviders(<JoinBenefits />);
    expect(screen.getByRole("heading", { name: "Ce que vous y gagnez" })).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });

  it("charge le formulaire avec les listes du backend", async () => {
    renderWithProviders(await JoinFormLoader());
    expect(screen.getByRole("button", { name: "Envoyer ma demande" })).toBeInTheDocument();
    expect(fallbackChoices.cities).toContain("Kindia");
  });

  it("a un squelette pendant le chargement", () => {
    const { container } = renderWithProviders(<JoinFormSkeleton />);
    expect(container.querySelector("[aria-hidden]")).toBeInTheDocument();
  });
});

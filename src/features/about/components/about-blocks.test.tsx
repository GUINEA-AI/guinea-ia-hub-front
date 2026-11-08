import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithProviders } from "@/test/render";
import { mockTeam } from "../mock";
import { GoalsActivities } from "./goals-activities";
import { TeamGrid } from "./team-grid";
import { Values } from "./values";
import { VisionMission } from "./vision-mission";

describe("VisionMission", () => {
  it("présente la vision puis la mission", () => {
    renderWithProviders(<VisionMission />);

    expect(screen.getByText("Notre vision")).toBeVisible();
    expect(screen.getByText("Notre mission")).toBeVisible();
    expect(screen.getByText(/^Former aux usages de l'IA/)).toBeVisible();
  });
});

describe("Values", () => {
  it("décrit les cinq valeurs", () => {
    renderWithProviders(<Values />);

    expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual([
      "Accessible",
      "Utile",
      "Éthique",
      "Responsable",
      "Performance",
    ]);
    expect(screen.getAllByRole("definition")).toHaveLength(5);
  });
});

describe("GoalsActivities", () => {
  it("liste quatre objectifs et quatre activités sous leur titre", () => {
    renderWithProviders(<GoalsActivities />);

    const [goals, activities] = screen.getAllByRole("list");
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual([
      "Nos objectifs",
      "Nos activités",
    ]);
    expect(goals.children).toHaveLength(4);
    expect(activities).toHaveTextContent("Hackathons et appels à projets");
  });
});

describe("TeamGrid", () => {
  it("affiche chaque pôle avec ses initiales décoratives", () => {
    renderWithProviders(<TeamGrid members={mockTeam} />);

    const members = screen.getAllByRole("listitem");
    expect(members).toHaveLength(8);
    expect(members[0]).toHaveTextContent("PRPrésidenceBureau exécutif");
    expect(screen.getByText("PR")).toHaveAttribute("aria-hidden", "true");
  });
});

import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { mockSiteSettings } from "@/core/site/mock";
import { mockAboutPage } from "@/features/about/mock";
import { renderWithProviders } from "@/test/render";
import {
  deleteKeyFigureAction,
  deleteTeamMemberAction,
  saveKeyFigureAction,
  updateAboutSectionAction,
  updateSettingsAction,
  updateTeamMemberAction,
  createTeamMemberAction,
} from "../actions";
import type { TeamMemberAdmin } from "../schema";
import { AboutSectionsEditor } from "./about-sections-editor";
import { KeyFiguresEditor } from "./key-figures-editor";
import { SettingsForm } from "./settings-form";
import { TeamList } from "./team-list";
import { TeamMemberForm } from "./team-member-form";

vi.mock("../actions", () => ({
  updateSettingsAction: vi.fn(),
  updateAboutSectionAction: vi.fn(),
  createTeamMemberAction: vi.fn(),
  updateTeamMemberAction: vi.fn(),
  deleteTeamMemberAction: vi.fn(),
  saveKeyFigureAction: vi.fn(),
  deleteKeyFigureAction: vi.fn(),
}));
vi.mock("@/core/media/actions", () => ({ uploadImageAction: vi.fn() }));

const SAVED = { ok: true, message: "Modifications enregistrées." };

const member = (overrides: Partial<TeamMemberAdmin> = {}): TeamMemberAdmin => ({
  id: "m1",
  fullName: "Awa Camara",
  positionTitle: "Responsable",
  team: "Pôle Formation",
  photoUrl: null,
  shortBio: null,
  linkedinUrl: null,
  position: 0,
  isVisible: true,
  ...overrides,
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe("SettingsForm", () => {
  it("enregistre les paramètres modifiés et annonce le résultat", async () => {
    vi.mocked(updateSettingsAction).mockResolvedValue(SAVED);
    const user = userEvent.setup();
    renderWithProviders(<SettingsForm settings={mockSiteSettings} />);

    await user.type(screen.getByRole("textbox", { name: "Téléphone" }), "+224 620 12 34 56");
    await user.click(screen.getByRole("button", { name: "Enregistrer" }));

    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("Modifications enregistrées."),
    );
    expect(vi.mocked(updateSettingsAction).mock.calls[0][1].values).toMatchObject({
      contactPhone: "+224 620 12 34 56",
    });
  });

  it("bloque l'envoi d'un lien invalide, avec le message sous le champ", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SettingsForm settings={mockSiteSettings} />);

    await user.type(screen.getByRole("textbox", { name: "YouTube" }), "youtube.com");
    await user.click(screen.getByRole("button", { name: "Enregistrer" }));

    expect(
      await screen.findByText("Saisissez une adresse complète, qui commence par https://."),
    ).toBeVisible();
    expect(updateSettingsAction).not.toHaveBeenCalled();
  });
});

describe("AboutSectionsEditor", () => {
  it("affiche une section par formulaire, et signale une section vide", () => {
    const sections = mockAboutPage.sections.map((section, index) =>
      index === 0 ? { ...section, content: "" } : section,
    );
    renderWithProviders(<AboutSectionsEditor sections={sections} />);

    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(6);
    const first = within(screen.getByRole("region", { name: "Qui sommes-nous ?" }));
    expect(first.getByText(/Pas encore rédigée/)).toBeVisible();
    expect(screen.getAllByRole("textbox", { name: "Titre" })).toHaveLength(6);
  });

  it("enregistre la section modifiée avec sa clé", async () => {
    vi.mocked(updateAboutSectionAction).mockResolvedValue(SAVED);
    const user = userEvent.setup();
    renderWithProviders(<AboutSectionsEditor sections={mockAboutPage.sections.slice(1, 2)} />);

    const title = screen.getByRole("textbox", { name: "Titre" });
    await user.clear(title);
    await user.type(title, "Ce que nous voyons");
    await user.click(screen.getByRole("button", { name: "Enregistrer" }));

    await waitFor(() =>
      expect(vi.mocked(updateAboutSectionAction).mock.calls[0][1].values).toMatchObject({
        key: "vision",
        title: "Ce que nous voyons",
      }),
    );
  });
});

describe("TeamList", () => {
  it("liste les membres avec un lien vers leur fiche, et signale un membre masqué", () => {
    renderWithProviders(
      <TeamList
        members={[
          member(),
          member({ id: "m2", fullName: "Mamadou Bah", isVisible: false, team: null }),
        ]}
      />,
    );

    expect(screen.getByRole("link", { name: /Awa Camara/ })).toHaveAttribute(
      "href",
      "/fr/admin/equipe/m1",
    );
    expect(screen.getByRole("link", { name: /Mamadou Bah/ })).toHaveTextContent("Masqué");
  });

  it("propose d'ajouter un premier membre", () => {
    renderWithProviders(<TeamList members={[]} />);

    expect(screen.getByRole("link", { name: "Nouveau membre" })).toHaveAttribute(
      "href",
      "/fr/admin/equipe/nouveau",
    );
  });
});

describe("TeamMemberForm", () => {
  it("crée un membre avec l'ordre proposé", async () => {
    vi.mocked(createTeamMemberAction).mockResolvedValue(undefined as never);
    const user = userEvent.setup();
    renderWithProviders(<TeamMemberForm nextPosition={3} />);

    await user.type(screen.getByRole("textbox", { name: /Nom complet/ }), "Awa Camara");
    await user.type(screen.getByRole("textbox", { name: /Fonction/ }), "Responsable");
    await user.click(screen.getByRole("button", { name: "Ajouter le membre" }));

    await waitFor(() =>
      expect(vi.mocked(createTeamMemberAction).mock.calls[0][1].values).toMatchObject({
        fullName: "Awa Camara",
        position: 3,
      }),
    );
    expect(screen.queryByRole("button", { name: "Supprimer le membre" })).not.toBeInTheDocument();
  });

  it("modifie un membre, montre l'aperçu de sa photo, et le supprime après confirmation", async () => {
    vi.mocked(updateTeamMemberAction).mockResolvedValue(SAVED);
    vi.mocked(deleteTeamMemberAction).mockResolvedValue(undefined as never);
    const user = userEvent.setup();
    const { container } = renderWithProviders(
      <TeamMemberForm member={member({ photoUrl: "/media/awa.webp" })} canUpload />,
    );

    expect(container.querySelector("img")).toHaveAttribute(
      "src",
      "http://localhost:8000/media/awa.webp",
    );
    expect(screen.getByRole("button", { name: "Choisir une image" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Enregistrer" }));
    await waitFor(() => expect(updateTeamMemberAction).toHaveBeenCalled());

    await user.click(screen.getByRole("button", { name: "Supprimer le membre" }));
    const dialog = await screen.findByRole("dialog", { name: "Supprimer ce membre ?" });
    await user.click(within(dialog).getByRole("button", { name: "Supprimer le membre" }));
    await waitFor(() => expect(deleteTeamMemberAction).toHaveBeenCalledWith("fr", "m1"));
  });
});

describe("KeyFiguresEditor", () => {
  const figures = [
    { id: 1, label: "Membres", value: "1 240", position: 0 },
    { id: 2, label: "Régions", value: "8", position: 1 },
  ];

  it("affiche un formulaire par chiffre et un formulaire d'ajout, à la suite", () => {
    renderWithProviders(<KeyFiguresEditor figures={figures} />);

    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual([
      "Chiffre 1",
      "Chiffre 2",
      "Nouveau chiffre",
    ]);
    const add = within(screen.getByRole("region", { name: "Nouveau chiffre" }));
    expect(add.getByRole("spinbutton", { name: "Ordre" })).toHaveValue(2);
  });

  it("ajoute un chiffre puis vide le formulaire d'ajout", async () => {
    vi.mocked(saveKeyFigureAction).mockResolvedValue(SAVED);
    const user = userEvent.setup();
    renderWithProviders(<KeyFiguresEditor figures={[]} />);

    expect(screen.getByText("Aucun chiffre pour le moment.")).toBeVisible();
    const add = () => within(screen.getByRole("region", { name: "Nouveau chiffre" }));
    await user.type(add().getByRole("textbox", { name: /Libellé/ }), "Projets");
    await user.type(add().getByRole("textbox", { name: /Valeur/ }), "12");
    await user.click(add().getByRole("button", { name: "Ajouter un chiffre" }));

    await waitFor(() => expect(add().getByRole("textbox", { name: /Libellé/ })).toHaveValue(""));
    expect(vi.mocked(saveKeyFigureAction).mock.calls[0]).toEqual([
      "fr",
      null,
      { values: { label: "Projets", value: "12", position: 0 } },
    ]);
  });

  it("supprime un chiffre après confirmation", async () => {
    vi.mocked(deleteKeyFigureAction).mockResolvedValue({
      ok: true,
      message: "Suppression enregistrée.",
    });
    const user = userEvent.setup();
    renderWithProviders(<KeyFiguresEditor figures={figures} />);

    const first = within(screen.getByRole("region", { name: "Chiffre 1" }));
    await user.click(first.getByRole("button", { name: "Supprimer" }));
    await user.click(
      within(await screen.findByRole("dialog")).getByRole("button", { name: "Supprimer" }),
    );

    await waitFor(() => expect(deleteKeyFigureAction).toHaveBeenCalledWith("fr", 1));
    expect(await screen.findByText("Suppression enregistrée.")).toBeVisible();
  });
});

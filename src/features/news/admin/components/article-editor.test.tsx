import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeArticlePayload, makeNewsCategory } from "@/test/factories";
import { renderWithProviders } from "@/test/render";
import { articleAdminSchema, type ArticleAdminPayload } from "../../schema";
import {
  changeArticleStatusAction,
  createArticleAction,
  deleteArticleAction,
  updateArticleAction,
} from "../actions";
import { ArticleEditor } from "./article-editor";

vi.mock("../actions", () => ({
  changeArticleStatusAction: vi.fn(),
  createArticleAction: vi.fn(),
  deleteArticleAction: vi.fn(),
  updateArticleAction: vi.fn(),
}));

const CATEGORIES = [
  makeNewsCategory(),
  makeNewsCategory({ id: 3, name: "Partenariats", slug: "partenariats" }),
];

const makeArticle = (overrides: Partial<ArticleAdminPayload> = {}) =>
  articleAdminSchema.parse(
    makeArticlePayload({ id: "art-1", title: "Ateliers sur les campus", ...overrides }),
  );

describe("ArticleEditor", () => {
  beforeEach(() => vi.resetAllMocks());

  it("crée un brouillon avec les valeurs saisies", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ArticleEditor categories={CATEGORIES} canWrite canPublish />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Nouvel article");
    expect(screen.queryByRole("group", { name: "Actions sur l'article" })).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /Auteur affiché/ })).toHaveValue("Équipe Guinea IA");

    await user.type(screen.getByRole("textbox", { name: /^Titre\s*\*?$/ }), "Hackathon agricole");
    await user.click(screen.getByRole("combobox", { name: /Catégorie/ }));
    await user.click(await screen.findByRole("option", { name: "Partenariats" }));
    await user.click(await screen.findByRole("textbox", { name: /Texte de l'article/ }));
    await user.keyboard("Les inscriptions sont ouvertes.");
    await user.click(screen.getByRole("button", { name: "Créer le brouillon" }));

    await waitFor(() =>
      expect(createArticleAction).toHaveBeenCalledWith(
        "fr",
        expect.objectContaining({
          title: "Hackathon agricole",
          categoryId: "3",
          content: "<p>Les inscriptions sont ouvertes.</p>",
        }),
      ),
    );
  });

  it("enregistre les champs modifiés d'un article existant", async () => {
    vi.mocked(updateArticleAction).mockResolvedValue({ ok: true, message: "Enregistré." });
    const user = userEvent.setup();
    renderWithProviders(
      <ArticleEditor article={makeArticle()} categories={CATEGORIES} canWrite canPublish />,
    );

    await user.type(screen.getByRole("textbox", { name: /Accroche/ }), " Suite");
    await user.click(screen.getByRole("button", { name: "Enregistrer" }));

    await waitFor(() =>
      expect(updateArticleAction).toHaveBeenCalledWith("fr", "art-1", {
        values: expect.objectContaining({ excerpt: "Extrait Suite" }),
        dirty: ["excerpt"],
      }),
    );
    expect(await screen.findByText("Enregistré.")).toBeInTheDocument();
  });

  it("publie un brouillon et supprime un brouillon jamais publié", async () => {
    vi.mocked(changeArticleStatusAction).mockResolvedValue({
      ok: true,
      message: "Article publié : il est en ligne.",
    });
    vi.mocked(deleteArticleAction).mockResolvedValue(undefined as never);
    const user = userEvent.setup();
    renderWithProviders(
      <ArticleEditor
        article={makeArticle({ status: "Brouillon", publishedAt: null })}
        categories={CATEGORIES}
        canWrite
        canPublish
      />,
    );

    await user.click(screen.getByRole("button", { name: "Publier" }));
    expect(changeArticleStatusAction).toHaveBeenCalledWith("fr", "art-1", "publish");
    expect(await screen.findByText("Article publié : il est en ligne.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Supprimer" }));
    await user.click(await screen.findByRole("button", { name: "Supprimer définitivement" }));
    expect(deleteArticleAction).toHaveBeenCalledWith("fr", "art-1");
  });

  it("lie la page publique d'un article publié, et reste en lecture seule sans droit", () => {
    renderWithProviders(
      <ArticleEditor
        article={makeArticle({ slug: "ateliers-campus" })}
        categories={CATEGORIES}
        canWrite={false}
        canPublish={false}
      />,
    );

    expect(
      screen.getByRole("link", { name: "Voir la page publique (nouvel onglet)" }),
    ).toHaveAttribute("href", "/fr/actualites/ateliers-campus");
    expect(screen.getByRole("textbox", { name: /^Titre\s*\*?$/ })).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Enregistrer" })).not.toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Actions sur l'article" })).not.toBeInTheDocument();
  });
});

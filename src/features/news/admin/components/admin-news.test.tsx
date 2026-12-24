import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { makeUser } from "@/test/auth";
import { makeArticlePayload, makeNewsCategory } from "@/test/factories";
import { renderWithProviders } from "@/test/render";
import { articleAdminSchema, type ArticleAdmin } from "../../schema";
import { parseAdminNewsQuery } from "../query";
import { AdminNews } from "./admin-news";

const EDITOR = makeUser({ permissions: ["news:read", "news:write", "news:publish"] });
const READER = makeUser({ permissions: ["news:read"] });
const CATEGORIES = [
  makeNewsCategory(),
  makeNewsCategory({ id: 3, name: "Partenariats", slug: "partenariats" }),
];

const article = (overrides: Parameters<typeof makeArticlePayload>[0] = {}): ArticleAdmin =>
  articleAdminSchema.parse(makeArticlePayload(overrides));

type RenderOptions = {
  user?: typeof EDITOR;
  params?: Record<string, string>;
  items?: ArticleAdmin[];
  total?: number;
};

function renderList({
  user = EDITOR,
  params = {},
  items = [],
  total = items.length,
}: RenderOptions) {
  const query = parseAdminNewsQuery(params);
  renderWithProviders(
    <AdminNews
      user={user}
      query={query}
      news={{ items, total, page: query.page, pageSize: 20 }}
      categories={CATEGORIES}
    />,
  );
}

describe("AdminNews", () => {
  it("liste les articles avec leur publication, leur catégorie et leur statut", () => {
    renderList({
      items: [
        article({ id: "a1", title: "Publié", slug: "publie", publishedAt: "2026-09-03T09:00:00Z" }),
        article({ id: "a2", title: "Brouillon", status: "Brouillon", publishedAt: null }),
      ],
      total: 25,
    });

    expect(screen.getByRole("link", { name: "Nouvel article" })).toHaveAttribute(
      "href",
      "/fr/admin/actualites/nouveau",
    );
    expect(screen.getByText("25 articles")).toBeInTheDocument();
    const table = within(screen.getByRole("table", { name: "Articles, page 1" }));
    expect(table.getByRole("link", { name: "Publié" })).toHaveAttribute(
      "href",
      "/fr/admin/actualites/a1",
    );
    expect(table.getByText("3 septembre 2026")).toBeInTheDocument();
    expect(table.getByText("Jamais publié")).toBeInTheDocument();
    expect(
      table.getByRole("link", { name: "Voir sur le site : Publié (nouvel onglet)" }),
    ).toHaveAttribute("href", "/fr/actualites/publie");
    expect(screen.getByRole("link", { name: "Page suivante" })).toHaveAttribute(
      "href",
      "/fr/admin/actualites?page=2",
    );
  });

  it("garde les autres filtres dans chaque lien de filtre", () => {
    renderList({ params: { statut: "brouillon", q: "ia" }, items: [article()] });

    const categories = within(screen.getByRole("navigation", { name: "Catégorie" }));
    expect(categories.getByRole("link", { name: "Partenariats" })).toHaveAttribute(
      "href",
      "/fr/admin/actualites?statut=brouillon&categorie=3&q=ia",
    );
    expect(categories.getByRole("link", { name: "Toutes les catégories" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("propose d'effacer les filtres quand ils ne donnent rien", () => {
    renderList({ params: { categorie: "3" } });

    expect(screen.getByText("Aucun article pour ces filtres.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Effacer les filtres" })).toHaveAttribute(
      "href",
      "/fr/admin/actualites",
    );
  });

  it("invite à rédiger le premier article, ou l'annonce sans droit d'écrire", () => {
    renderList({});
    expect(screen.getByText("Rédigez votre premier article.")).toBeInTheDocument();
  });

  it("n'offre pas la création sans news:write", () => {
    renderList({ user: READER });
    expect(screen.getByText("Aucun article pour le moment.")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Nouvel article" })).not.toBeInTheDocument();
  });
});

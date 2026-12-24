import { FilePlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { adminRoutes } from "@/config/navigation";
import { ContentListPage } from "@/core/admin/content/content-list";
import { FilterLinks, SearchForm, StatusTabs } from "@/core/admin/content/list-filters";
import { statusParam } from "@/core/admin/content/status";
import { ContentTable } from "@/core/admin/content/content-table";
import type { Paginated } from "@/core/api/types";
import { can, type CurrentUser } from "@/core/auth/user";
import { formatDate } from "@/lib/dates";
import type { ArticleAdmin, NewsCategory } from "../../schema";
import { adminNewsHref, hasNewsFilters, type AdminNewsQuery } from "../query";

type AdminNewsProps = {
  user: CurrentUser;
  query: AdminNewsQuery;
  news: Paginated<ArticleAdmin>;
  categories: readonly NewsCategory[];
};

/** Filtres de la liste : statut, recherche, catégorie. */
function NewsFilters({
  query,
  categories,
}: Readonly<{ query: AdminNewsQuery; categories: readonly NewsCategory[] }>) {
  const t = useTranslations("Admin.news.filters");
  const { status, categoryId, q } = query;
  const names = new Map(categories.map((category) => [String(category.id), category.name]));

  return (
    <div className="mb-6 flex flex-col gap-4">
      <StatusTabs
        status={status}
        hrefFor={(value) => adminNewsHref({ status: value, categoryId, q })}
      />
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <SearchForm
          id="news-search"
          q={q}
          placeholder={t("searchPlaceholder")}
          keep={{ statut: status && statusParam(status), categorie: categoryId?.toString() }}
        />
        <FilterLinks
          label={t("category")}
          values={[undefined, ...names.keys()]}
          current={categoryId?.toString()}
          hrefFor={(value) =>
            adminNewsHref({ status, categoryId: value ? Number(value) : undefined, q })
          }
          labelFor={(value) => (value ? names.get(value) : t("allCategories"))}
        />
      </div>
    </div>
  );
}

/** Liste des articles du back-office. */
export function AdminNews({ user, query, news, categories }: Readonly<AdminNewsProps>) {
  const t = useTranslations("Admin.news");

  return (
    <ContentListPage
      namespace="Admin.news"
      listHref={adminRoutes.news}
      create={
        can(user, "news:write") ? { href: adminRoutes.newArticle, icon: FilePlusIcon } : undefined
      }
      filters={<NewsFilters query={query} categories={categories} />}
      filtered={hasNewsFilters(query)}
      total={news.total}
      page={query.page}
      hrefFor={(page) => adminNewsHref({ ...query, page })}
    >
      <ContentTable
        items={news.items}
        caption={t("list.caption", { page: query.page })}
        hrefFor={(article) => adminRoutes.article(article.id)}
        publicHrefFor={(article) => `/actualites/${article.slug}`}
        columns={[
          {
            header: t("list.publishedAt"),
            nowrap: true,
            cell: (article) =>
              article.publishedAt ? formatDate(article.publishedAt) : t("list.notPublished"),
          },
          { header: t("list.category"), cell: (article) => article.category.name },
        ]}
      />
    </ContentListPage>
  );
}

import { notFound } from "next/navigation";
import { useTranslations } from "next-intl";
import { Pagination } from "@/components/common/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@/i18n/navigation";
import { getNews, getNewsCategories } from "../api";
import { newsHref, parseNewsQuery } from "../query";
import type { NewsCategory } from "../schema";
import { NewsGrid, NewsGridSkeleton } from "./latest-news";

export const NEWS_PAGE_SIZE = 9;

const CHIP =
  "text-muted-foreground hover:text-foreground hover:border-line-strong aria-[current=page]:bg-primary aria-[current=page]:border-primary aria-[current=page]:text-primary-foreground inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold whitespace-nowrap";

type CategoryFilterProps = {
  categories: readonly NewsCategory[];
  active: string | undefined;
};

/** Filtre par catégorie : des liens, pour que chaque filtre ait son URL. */
export function NewsCategoryFilter({ categories, active }: Readonly<CategoryFilterProps>) {
  const t = useTranslations("News");

  return (
    <nav aria-label={t("categories")} className="mb-8">
      <ul className="flex flex-wrap gap-2">
        {[undefined, ...categories].map((category) => (
          <li key={category?.slug ?? "all"}>
            <Link
              href={newsHref(category?.slug)}
              aria-current={category?.slug === active ? "page" : undefined}
              scroll={false}
              className={CHIP}
            >
              {category?.name ?? t("allCategories")}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

type NewsBrowserProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * Catégories, grille et pagination des actualités. `searchParams` est lu dans le Suspense ; les
 * valeurs extraites passent ensuite aux fonctions mises en cache.
 */
export async function NewsBrowser({ searchParams }: Readonly<NewsBrowserProps>) {
  const { category, page } = parseNewsQuery(await searchParams);
  const [news, categories] = await Promise.all([
    getNews({ category, page, pageSize: NEWS_PAGE_SIZE }),
    getNewsCategories(),
  ]);
  const totalPages = Math.ceil(news.total / NEWS_PAGE_SIZE);
  if (page > Math.max(totalPages, 1)) notFound();

  return (
    <>
      <NewsCategoryFilter categories={categories} active={category} />
      <NewsGrid news={news.items} />
      <Pagination
        page={page}
        totalPages={totalPages}
        hrefFor={(target) => newsHref(category, target)}
      />
    </>
  );
}

const SKELETON_CARDS = 6;

export function NewsBrowserSkeleton() {
  const t = useTranslations("Common");

  return (
    <div role="status">
      <span className="sr-only">{t("loading")}</span>
      <Skeleton aria-hidden className="mb-8 h-11 w-full max-w-xl rounded-full" />
      <NewsGridSkeleton count={SKELETON_CARDS} />
    </div>
  );
}

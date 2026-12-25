import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ListPage } from "@/components/layout/list-page";
import { NewsBrowser, NewsBrowserSkeleton } from "@/features/news/components/news-browser";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("News");
  return pageMetadata({ title: t("title"), description: t("description"), href: "/actualites" });
}

export default function NewsPage({ searchParams }: PageProps<"/[locale]/actualites">) {
  const t = useTranslations("News");

  return (
    <ListPage title={t("title")} description={t("description")} fallback={<NewsBrowserSkeleton />}>
      <NewsBrowser searchParams={searchParams} />
    </ListPage>
  );
}

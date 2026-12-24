import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { AsyncSection } from "@/components/common/async-section";
import { Container } from "@/components/common/container";
import { PageHeader } from "@/components/common/page-header";
import { NewsBrowser, NewsBrowserSkeleton } from "@/features/news/components/news-browser";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("News");
  return pageMetadata({ title: t("title"), description: t("description"), href: "/actualites" });
}

// L'en-tête fait partie du shell statique ; la liste dépend de l'URL et arrive dans le Suspense.
export default function NewsPage({ searchParams }: PageProps<"/[locale]/actualites">) {
  const t = useTranslations("News");

  return (
    <>
      <PageHeader
        title={t("title")}
        description={t("description")}
        breadcrumbs={[{ label: t("title") }]}
      />
      <Container className="py-16">
        <AsyncSection fallback={<NewsBrowserSkeleton />}>
          <NewsBrowser searchParams={searchParams} />
        </AsyncSection>
      </Container>
    </>
  );
}

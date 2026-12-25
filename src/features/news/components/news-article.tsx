import { CalendarIcon, UserIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Container } from "@/components/common/container";
import { Cover } from "@/components/common/cover";
import { PageHeader } from "@/components/common/page-header";
import { RichText } from "@/components/common/rich-text";
import { Section } from "@/components/common/section";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/dates";
import type { News } from "../schema";
import { NewsGrid } from "./latest-news";

// Une seule colonne de lecture, à la largeur des textes d'À propos.
const ARTICLE = "mx-auto flex max-w-[760px] flex-col gap-8 py-16";

/** Article publié : en-tête, couverture, auteur et date, contenu, puis d'autres actualités. */
export function NewsArticleView({ news }: Readonly<{ news: News }>) {
  const t = useTranslations("News");

  return (
    <>
      <PageHeader
        eyebrow={news.category.name}
        title={news.title}
        description={news.excerpt ?? undefined}
        breadcrumbs={[{ label: t("title"), href: "/actualites" }, { label: news.title }]}
      />
      <Container>
        <article className={ARTICLE}>
          <p className="text-muted-foreground flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            {news.publishedAt && (
              <span className="inline-flex items-center gap-1.5">
                <CalendarIcon aria-hidden className="size-4" />
                <time dateTime={news.publishedAt}>
                  {t("publishedOn", { date: formatDate(news.publishedAt) })}
                </time>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <UserIcon aria-hidden className="size-4" />
              {t("by", { author: news.authorName })}
            </span>
          </p>
          <Cover
            imageUrl={news.coverImageUrl}
            slug={news.slug}
            sizes="(min-width: 800px) 760px, 100vw"
            priority
            className="aspect-[21/9] overflow-hidden rounded-[14px]"
          />
          <div className="text-[16.5px] leading-[1.75]">
            <RichText html={news.content} />
          </div>
        </article>
      </Container>
      {news.related.length > 0 && (
        <Section alt title={t("related")} action={{ href: "/actualites", label: t("all") }}>
          <NewsGrid news={news.related} />
        </Section>
      )}
    </>
  );
}

export function NewsArticleSkeleton() {
  return (
    <PageSkeleton>
      <Container aria-hidden className={ARTICLE}>
        <Skeleton className="h-5 w-64" />
        <Skeleton className="aspect-[21/9] rounded-[14px]" />
        <Skeleton className="h-48" />
      </Container>
    </PageSkeleton>
  );
}

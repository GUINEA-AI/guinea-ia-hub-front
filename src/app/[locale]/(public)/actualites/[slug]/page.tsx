import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AsyncSection } from "@/components/common/async-section";
import { ComingSoon } from "@/components/layout/coming-soon";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { getNewsBySlug } from "@/features/news/api";
import { pageMetadata } from "@/lib/metadata";

type Props = PageProps<"/[locale]/actualites/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const news = await getNewsBySlug(slug);
  return news
    ? pageMetadata({ title: news.title, description: news.excerpt, href: `/actualites/${slug}` })
    : {};
}

// Slug lu dans le Suspense, comme pour la fiche événement.
async function NewsDetails({ params }: Pick<Props, "params">) {
  const news = await getNewsBySlug((await params).slug);
  if (!news) notFound();

  return <ComingSoon section="news" item={{ title: news.title, eyebrow: news.category }} />;
}

// Provisoire : l'article complet arrive en S5.
export default function NewsArticlePage({ params }: Props) {
  return (
    <AsyncSection fallback={<PageSkeleton />}>
      <NewsDetails params={params} />
    </AsyncSection>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AsyncSection } from "@/components/common/async-section";
import { getNewsBySlug } from "@/features/news/api";
import { NewsArticleSkeleton, NewsArticleView } from "@/features/news/components/news-article";
import { pageMetadata } from "@/lib/metadata";

type Props = PageProps<"/[locale]/actualites/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const news = await getNewsBySlug(slug);
  if (!news) return {};
  return pageMetadata({
    title: news.metaTitle ?? news.title,
    description: news.metaDescription ?? news.excerpt ?? undefined,
    image: news.coverImageUrl,
    href: `/actualites/${slug}`,
  });
}

// Slug lu dans le Suspense, comme pour la fiche événement.
async function NewsContent({ params }: Pick<Props, "params">) {
  const news = await getNewsBySlug((await params).slug);
  if (!news) notFound();
  return <NewsArticleView news={news} />;
}

export default function NewsArticlePage({ params }: Props) {
  return (
    <AsyncSection fallback={<NewsArticleSkeleton />}>
      <NewsContent params={params} />
    </AsyncSection>
  );
}

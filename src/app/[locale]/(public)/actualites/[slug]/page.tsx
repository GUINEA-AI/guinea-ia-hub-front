import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/layout/coming-soon";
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

// Provisoire : l'article complet arrive en S5.
export default async function NewsArticlePage({ params }: Props) {
  const news = await getNewsBySlug((await params).slug);
  if (!news) notFound();

  return <ComingSoon section="news" item={{ title: news.title, eyebrow: news.category }} />;
}

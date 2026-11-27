import { NewspaperIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { EmptyState } from "@/components/common/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { getLatestNews } from "../api";
import type { NewsSummary } from "../schema";
import { NewsCard } from "./news-card";

// Trois colonnes dès la tablette : en deux colonnes, la troisième carte resterait seule.
const GRID = "grid gap-5 md:grid-cols-3";

export function NewsGrid({ news }: Readonly<{ news: readonly NewsSummary[] }>) {
  const t = useTranslations("News");

  if (news.length === 0) return <EmptyState icon={NewspaperIcon} title={t("empty")} />;
  return (
    <ul className={GRID}>
      {news.map((item) => (
        <li key={item.id} className="flex">
          <NewsCard news={item} />
        </li>
      ))}
    </ul>
  );
}

/** Les dernières actualités, chargées côté serveur. À envelopper dans un Suspense. */
export async function LatestNews({ limit }: Readonly<{ limit: number }>) {
  const news = await getLatestNews({ limit });
  return <NewsGrid news={news} />;
}

export function NewsGridSkeleton({ count }: Readonly<{ count: number }>) {
  return (
    <div className={GRID} aria-hidden>
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={`news-${index}`} className="h-[340px] rounded-lg" />
      ))}
    </div>
  );
}

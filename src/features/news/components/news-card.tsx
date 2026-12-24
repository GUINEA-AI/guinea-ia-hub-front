import { CalendarIcon } from "lucide-react";
import { Cover } from "@/components/common/cover";
import { Link } from "@/i18n/navigation";
import { formatDate } from "@/lib/dates";
import type { NewsSummary } from "../schema";

export function NewsCard({ news }: Readonly<{ news: NewsSummary }>) {
  return (
    <Link
      href={`/actualites/${news.slug}`}
      className="bg-card hover:border-line-strong hover:shadow-card flex w-full flex-col overflow-hidden rounded-lg border transition-shadow"
    >
      <Cover
        imageUrl={news.coverImageUrl}
        slug={news.slug}
        label={news.category.name}
        sizes="(min-width: 768px) 360px, 100vw"
      />
      <div className="flex flex-1 flex-col gap-2 px-5 pt-[18px] pb-5">
        {news.publishedAt && (
          <p className="text-muted-foreground flex items-center gap-1.5 text-[13px]">
            <CalendarIcon aria-hidden className="size-3.5" />
            <time dateTime={news.publishedAt}>{formatDate(news.publishedAt)}</time>
          </p>
        )}
        <h3 className="text-[17px] leading-snug font-bold">{news.title}</h3>
        {news.excerpt && (
          <p className="text-muted-foreground line-clamp-3 text-sm">{news.excerpt}</p>
        )}
      </div>
    </Link>
  );
}

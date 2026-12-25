import { CalendarIcon } from "lucide-react";
import { GeneratedCover } from "@/components/common/generated-cover";
import { Link } from "@/i18n/navigation";
import { formatDate } from "@/lib/dates";
import { hashString } from "@/lib/hash";
import type { NewsSummary } from "../schema";

const COVER_VARIANTS = 7;

// Couverture toujours générée en S2. `news.cover` sera affichée en S5, quand l'hôte des médias
// sera connu (images.remotePatterns).
export function NewsCard({ news }: Readonly<{ news: NewsSummary }>) {
  const hash = hashString(news.slug);

  return (
    <Link
      href={`/actualites/${news.slug}`}
      className="bg-card hover:border-line-strong hover:shadow-card flex w-full flex-col overflow-hidden rounded-lg border transition-shadow"
    >
      <GeneratedCover hue={hash % 360} seed={(hash % COVER_VARIANTS) + 1} label={news.category} />
      <div className="flex flex-1 flex-col gap-2 px-5 pt-[18px] pb-5">
        <p className="text-muted-foreground flex items-center gap-1.5 text-[13px]">
          <CalendarIcon aria-hidden className="size-3.5" />
          <time dateTime={news.publishedAt}>{formatDate(news.publishedAt)}</time>
        </p>
        <h3 className="text-[17px] leading-snug font-bold">{news.title}</h3>
        <p className="text-muted-foreground text-sm">{news.excerpt}</p>
      </div>
    </Link>
  );
}

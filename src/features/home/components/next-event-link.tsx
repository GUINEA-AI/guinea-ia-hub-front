import { CalendarIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@/i18n/navigation";
import { formatDate } from "@/lib/dates";
import { cn } from "@/lib/utils";

/**
 * Données simples du prochain événement. La page les passe depuis features/events,
 * que features/home n'importe pas (règle n° 2).
 */
export type NextEvent = {
  slug: string;
  title: string;
  startsAt: string;
  location: string | null;
};

const LINE = "flex max-w-[560px] items-start gap-3 border-t pt-5";

/** Ligne « Prochain rendez-vous » du Hero. Rien n'est affiché sans événement programmé. */
export function NextEventLink({ event }: Readonly<{ event?: NextEvent }>) {
  const t = useTranslations("Home.nextEvent");

  if (!event) return null;
  return (
    <Link href={`/evenements/${event.slug}`} className={cn("group", LINE)}>
      <CalendarIcon aria-hidden className="text-primary mt-0.5 size-5 shrink-0" />
      <span className="flex flex-col gap-0.5">
        <span className="text-primary text-sm font-semibold">{t("label")}</span>
        <span className="font-semibold group-hover:underline">{event.title}</span>
        <span className="text-muted-foreground text-sm">
          <time dateTime={event.startsAt}>{formatDate(event.startsAt)}</time>
          {event.location && `, ${event.location}`}
        </span>
      </span>
    </Link>
  );
}

export function NextEventLinkSkeleton() {
  return (
    <div className={LINE} aria-hidden>
      <Skeleton className="size-5" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-5 w-4/5" />
      </div>
    </div>
  );
}

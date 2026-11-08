import { CalendarIcon, MapPinIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { GeneratedCover } from "@/components/common/generated-cover";
import { ToneBadge } from "@/components/common/tone-badge";
import { Link } from "@/i18n/navigation";
import { formatDate, scheduleValues } from "@/lib/dates";
import { hashString } from "@/lib/hash";
import { cn } from "@/lib/utils";
import type { EventSummary } from "../schema";

const COVER_VARIANTS = 7;

type EventCardProps = {
  event: EventSummary;
  /** Place le visuel à droite à partir de la tablette ; sur mobile, il reste au-dessus. */
  reversed?: boolean;
};

// Carte horizontale de l'accueil : un visuel d'un côté, les informations de l'autre.
// Couverture toujours générée, comme pour les actualités, tant que l'hôte des médias n'est pas connu.
export function EventCard({ event, reversed = false }: Readonly<EventCardProps>) {
  const t = useTranslations("Events");
  const hash = hashString(event.slug);
  const schedule = t("schedule", scheduleValues(event.startsAt, event.endsAt));

  return (
    <Link
      href={`/evenements/${event.slug}`}
      className={cn(
        "bg-card hover:border-line-strong hover:shadow-card grid overflow-hidden rounded-[14px] border transition-shadow sm:min-h-[176px]",
        reversed
          ? "sm:grid-cols-[minmax(0,5fr)_minmax(0,2fr)]"
          : "sm:grid-cols-[minmax(0,2fr)_minmax(0,5fr)]",
      )}
    >
      <GeneratedCover
        hue={hash % 360}
        seed={(hash % COVER_VARIANTS) + 1}
        label={event.category}
        className={cn("sm:aspect-auto", reversed && "sm:order-last")}
      />
      <div className="flex flex-col justify-center gap-2 p-5 sm:px-8 sm:py-6">
        <p className="text-primary flex items-center gap-1.5 text-[13px] font-semibold">
          <CalendarIcon aria-hidden className="size-3.5 shrink-0" />
          <span>
            <time dateTime={event.startsAt}>{formatDate(event.startsAt)}</time>, {schedule}
          </span>
        </p>
        <h3 className="text-xl leading-snug font-bold">{event.title}</h3>
        <p className="text-muted-foreground line-clamp-2 text-sm">{event.summary}</p>
        <p className="text-muted-foreground mt-1 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13.5px]">
          <span className="inline-flex items-center gap-1.5">
            <MapPinIcon aria-hidden className="size-3.5" />
            {event.location}
          </span>
          <ToneBadge tone="green">{t(`formats.${event.format}`)}</ToneBadge>
        </p>
      </div>
    </Link>
  );
}

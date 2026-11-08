import { ClockIcon, MapPinIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { buttonLinkVariants } from "@/components/common/button-link";
import { ToneBadge } from "@/components/common/tone-badge";
import { Link } from "@/i18n/navigation";
import { countCalendarDays, formatDate, formatDateParts, formatTime } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { EventSummary } from "../schema";

type EventRowProps = {
  event: EventSummary;
  /** Change l'action : « S'inscrire » à venir, « Voir le compte rendu » passé. */
  isPast?: boolean;
};

export function EventRow({ event, isPast = false }: Readonly<EventRowProps>) {
  const t = useTranslations("Events");
  const { day, month, year } = formatDateParts(event.startsAt);
  const days = countCalendarDays(event.startsAt, event.endsAt);
  const schedule =
    days > 1
      ? t("multiDay", { days, time: formatTime(event.startsAt) })
      : `${formatTime(event.startsAt)} – ${formatTime(event.endsAt)}`;

  return (
    <Link
      href={`/evenements/${event.slug}`}
      className="bg-card hover:border-primary grid grid-cols-[64px_1fr] items-center gap-5 rounded-lg border px-5 py-[18px] transition-colors sm:grid-cols-[78px_1fr_auto]"
    >
      <time
        dateTime={event.startsAt}
        className="bg-secondary rounded-lg border px-1 py-2 text-center"
      >
        <span className="sr-only">{formatDate(event.startsAt)}</span>
        <span aria-hidden className="block">
          <span className="font-heading text-primary block text-[26px] leading-none font-extrabold tabular-nums">
            {day}
          </span>
          <span className="text-muted-foreground font-mono text-[11px] tracking-[0.08em] uppercase">
            {month} {year}
          </span>
        </span>
      </time>
      <div>
        <div className="mb-1.5 flex flex-wrap gap-1.5">
          <ToneBadge tone="green">{event.category}</ToneBadge>
          <ToneBadge>{t(`formats.${event.format}`)}</ToneBadge>
        </div>
        <h3 className="text-[17px] leading-snug font-bold">{event.title}</h3>
        <p className="text-muted-foreground mt-1.5 flex flex-wrap gap-x-3.5 gap-y-1 text-[13.5px]">
          <span className="inline-flex items-center gap-1.5">
            <ClockIcon aria-hidden className="size-3.5" />
            {schedule}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPinIcon aria-hidden className="size-3.5" />
            {event.location}
          </span>
        </p>
      </div>
      <span
        className={cn(
          buttonLinkVariants({ variant: isPast ? "outline" : "primary", size: "sm" }),
          "col-span-full justify-self-start sm:col-span-1",
        )}
      >
        {isPast ? t("report") : t("register")}
      </span>
    </Link>
  );
}

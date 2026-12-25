import { useTranslations } from "next-intl";
import { useId } from "react";
import { formatDateRange, scheduleValues } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { Event } from "../schema";
import { RegistrationAction } from "./registration-action";

type EventInfoPanelProps = { event: Event; className?: string };

// « En pratique » : date, horaire, lieu, format et inscription. Pas d'encadré, comme ailleurs
// sur le site : un filet vert en tête, comme les parcours de l'accueil, puis un filet par ligne.
export function EventInfoPanel({ event, className }: Readonly<EventInfoPanelProps>) {
  const t = useTranslations("Events");
  const headingId = useId();
  const rows = [
    {
      label: t("details.date"),
      value: <time dateTime={event.startsAt}>{formatDateRange(event.startsAt, event.endsAt)}</time>,
    },
    {
      label: t("details.schedule"),
      value: t("schedule", scheduleValues(event.startsAt, event.endsAt)),
    },
    ...(event.location ? [{ label: t("details.location"), value: event.location }] : []),
    { label: t("details.format"), value: t(`formats.${event.format}`) },
    ...(event.remainingPlaces === null || event.isPast
      ? []
      : [{ label: t("details.places"), value: t("places", { count: event.remainingPlaces }) }]),
  ];

  return (
    <section
      aria-labelledby={headingId}
      className={cn("border-primary border-t-2 pt-5", className)}
    >
      <h2 id={headingId} className="mb-2 text-xl font-bold">
        {t("details.practical")}
      </h2>
      <dl>
        {rows.map(({ label, value }) => (
          <div key={label} className="flex justify-between gap-4 border-t py-3 text-[15px]">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-right font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="border-t pt-5">
        <RegistrationAction event={event} />
      </div>
    </section>
  );
}

import type { Messages } from "next-intl";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/common/button-link";
import { Eyebrow } from "@/components/common/eyebrow";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, scheduleValues } from "@/lib/dates";

/**
 * Données simples du prochain événement. La page les passe depuis features/events,
 * que features/home n'importe pas (règle n° 2).
 */
export type NextEvent = {
  slug: string;
  title: string;
  startsAt: string;
  endsAt: string;
  location: string;
  format: keyof Messages["Events"]["formats"];
};

const CARD = "relative rounded-[14px] border border-white/12 bg-white/5 p-[22px]";

function EventDetails({ event }: Readonly<{ event: NextEvent }>) {
  const t = useTranslations("Home.nextEvent");
  const tEvents = useTranslations("Events");
  const rows = [
    { label: t("date"), value: formatDate(event.startsAt) },
    {
      label: t("schedule"),
      value: tEvents("schedule", scheduleValues(event.startsAt, event.endsAt)),
    },
    { label: t("place"), value: event.location },
    { label: t("format"), value: tEvents(`formats.${event.format}`) },
  ];

  return (
    <>
      <h2 className="text-[19px] leading-snug font-bold text-white">{event.title}</h2>
      <dl className="mt-3.5 text-sm">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex justify-between gap-3 border-t border-white/10 py-3 first:border-t-0"
          >
            <dt className="text-hero-muted">{row.label}</dt>
            <dd className="text-right font-semibold text-white">{row.value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

/** Carte « Prochain rendez-vous » du Hero. Sans événement, elle renvoie vers l'agenda. */
export function NextEventCard({ event }: Readonly<{ event?: NextEvent }>) {
  const t = useTranslations("Home.nextEvent");

  return (
    <div className={CARD}>
      <Eyebrow className="text-hero-accent mb-2.5">{t("eyebrow")}</Eyebrow>
      {event ? <EventDetails event={event} /> : <p className="text-hero-muted">{t("empty")}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        {event && (
          <ButtonLink href={`/evenements/${event.slug}`} variant="on-dark" size="sm">
            {t("register")}
          </ButtonLink>
        )}
        <ButtonLink href="/evenements" variant="on-dark-outline" size="sm">
          {t("agenda")}
        </ButtonLink>
      </div>
    </div>
  );
}

export function NextEventCardSkeleton() {
  return (
    <div className={CARD} aria-hidden>
      <Skeleton className="h-3 w-32 bg-white/10" />
      <Skeleton className="mt-4 h-6 w-4/5 bg-white/10" />
      <Skeleton className="mt-6 h-36 bg-white/10" />
    </div>
  );
}

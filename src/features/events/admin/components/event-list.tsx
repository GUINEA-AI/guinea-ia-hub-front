import { ExternalLinkIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { adminRoutes } from "@/config/navigation";
import { Link } from "@/i18n/navigation";
import { formatDate, formatTime } from "@/lib/dates";
import type { EventAdmin } from "../schema";
import { StatusBadge } from "@/core/admin/content/status-badge";

type EventListProps = {
  events: readonly EventAdmin[];
  page: number;
};

const TITLE_LINK = "hover:text-primary font-semibold underline-offset-4 hover:underline";
const HEAD = "px-5 py-3.5 font-semibold";
const CELL = "px-5 py-4 align-middle";

function useEventDate() {
  const t = useTranslations("Admin.events.list");
  return (event: EventAdmin) =>
    t("dateTime", { date: formatDate(event.startsAt), time: formatTime(event.startsAt) });
}

/** « Voir sur le site », pour un événement publié : la fiche publique, dans un nouvel onglet. */
function PublicLink({ event }: Readonly<{ event: EventAdmin }>) {
  const t = useTranslations("Admin.events.list");
  if (event.status !== "published") return null;

  return (
    <Link
      href={`/evenements/${event.slug}`}
      target="_blank"
      rel="noopener"
      // Le nom accessible reprend le texte visible et précise l'événement et le nouvel onglet.
      aria-label={t("viewOnSiteLabel", { title: event.title })}
      className="text-primary inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap underline-offset-4 hover:underline"
    >
      <ExternalLinkIcon aria-hidden className="size-4" />
      {t("viewOnSite")}
    </Link>
  );
}

/**
 * Les événements d'une page : un tableau quand la liste dispose d'au moins 56rem (896 px), des
 * lignes empilées en dessous. Le seuil suit la largeur de la liste, pas celle de l'écran : à 1024 px,
 * la barre latérale ne laisse qu'environ 700 px, et les colonnes écrasaient le titre et coupaient
 * « Voir sur le site ». Pas de défilement horizontal, même à 360 px. Le titre mène à la page de
 * l'événement.
 */
export function EventList({ events, page }: Readonly<EventListProps>) {
  const t = useTranslations("Admin.events.list");
  const dateOf = useEventDate();

  return (
    <div className="bg-card @container overflow-hidden rounded-lg border">
      <table className="hidden w-full text-sm @4xl:table">
        <caption className="sr-only">{t("caption", { page })}</caption>
        <thead>
          <tr className="text-muted-foreground text-left text-xs tracking-wider uppercase">
            <th scope="col" className={HEAD}>
              {t("title")}
            </th>
            <th scope="col" className={HEAD}>
              {t("date")}
            </th>
            <th scope="col" className={HEAD}>
              {t("category")}
            </th>
            <th scope="col" className={HEAD}>
              {t("status")}
            </th>
            <th scope="col" className={HEAD}>
              <span className="sr-only">{t("actions")}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={event.id} className="hover:bg-secondary/50 border-t">
              <th scope="row" className={`${CELL} text-left`}>
                <Link href={adminRoutes.event(event.id)} className={TITLE_LINK}>
                  {event.title}
                </Link>
              </th>
              <td className={`${CELL} whitespace-nowrap`}>{dateOf(event)}</td>
              <td className={CELL}>{event.category}</td>
              <td className={CELL}>
                <StatusBadge status={event.status} />
              </td>
              <td className={`${CELL} text-right`}>
                <PublicLink event={event} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul aria-label={t("caption", { page })} className="divide-y @4xl:hidden">
        {events.map((event) => (
          <li key={event.id} className="flex flex-col gap-2 p-4">
            <Link href={adminRoutes.event(event.id)} className={TITLE_LINK}>
              {event.title}
            </Link>
            <p className="text-muted-foreground text-sm">
              {dateOf(event)} · {event.category}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <StatusBadge status={event.status} />
              <PublicLink event={event} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

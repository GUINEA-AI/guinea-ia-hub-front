import { useTranslations } from "next-intl";
import { adminRoutes } from "@/config/navigation";
import { ContentTable } from "@/core/admin/content/content-table";
import { formatDate, formatTime } from "@/lib/dates";
import type { EventAdmin } from "../schema";

type EventListProps = {
  events: readonly EventAdmin[];
  page: number;
};

/** Les événements d'une page : date et catégorie en plus du titre et du statut. */
export function EventList({ events, page }: Readonly<EventListProps>) {
  const t = useTranslations("Admin.events.list");

  return (
    <ContentTable
      items={events}
      caption={t("caption", { page })}
      hrefFor={(event) => adminRoutes.event(event.id)}
      publicHrefFor={(event) => `/evenements/${event.slug}`}
      columns={[
        {
          header: t("date"),
          nowrap: true,
          cell: (event) =>
            t("dateTime", { date: formatDate(event.startsAt), time: formatTime(event.startsAt) }),
        },
        { header: t("category"), cell: (event) => event.category },
      ]}
    />
  );
}

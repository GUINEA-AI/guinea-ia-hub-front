import { CalendarPlusIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { adminRoutes } from "@/config/navigation";
import { ContentListPage } from "@/core/admin/content/content-list";
import type { Paginated } from "@/core/api/types";
import { can, type CurrentUser } from "@/core/auth/user";
import { adminEventsHref, hasFilters, type AdminEventsQuery } from "../query";
import type { EventAdmin } from "../schema";
import { EventFilters } from "./event-filters";
import { EventList } from "./event-list";

type AdminEventsProps = {
  user: CurrentUser;
  query: AdminEventsQuery;
  events: Paginated<EventAdmin>;
};

/** Liste des événements du back-office. */
export function AdminEvents({ user, query, events }: Readonly<AdminEventsProps>) {
  const t = useTranslations("Admin.events");

  return (
    <ContentListPage
      title={t("title")}
      description={t("description")}
      create={
        can(user, "events:write")
          ? { href: adminRoutes.newEvent, label: t("new"), icon: CalendarPlusIcon }
          : undefined
      }
      filters={<EventFilters query={query} />}
      total={events.total}
      page={query.page}
      results={t("list.results", { count: events.total })}
      hrefFor={(page) => adminEventsHref({ ...query, page })}
      empty={{
        filtered: hasFilters(query)
          ? {
              title: t("empty.filteredTitle"),
              description: t("empty.filteredDescription"),
              clearHref: adminRoutes.events,
              clearLabel: t("empty.clearFilters"),
            }
          : undefined,
        first: { title: t("empty.firstTitle"), description: t("empty.firstDescription") },
        none: { title: t("empty.noneTitle"), description: t("empty.noneDescription") },
      }}
    >
      <EventList events={events.items} page={query.page} />
    </ContentListPage>
  );
}

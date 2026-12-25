import { CalendarPlusIcon } from "lucide-react";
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
  return (
    <ContentListPage
      namespace="Admin.events"
      listHref={adminRoutes.events}
      create={
        can(user, "events:write")
          ? { href: adminRoutes.newEvent, icon: CalendarPlusIcon }
          : undefined
      }
      filters={<EventFilters query={query} />}
      filtered={hasFilters(query)}
      total={events.total}
      page={query.page}
      hrefFor={(page) => adminEventsHref({ ...query, page })}
    >
      <EventList events={events.items} page={query.page} />
    </ContentListPage>
  );
}

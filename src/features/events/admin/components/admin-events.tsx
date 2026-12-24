import { CalendarPlusIcon, PlusIcon, SearchXIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/common/button-link";
import { EmptyState } from "@/components/common/empty-state";
import { adminRoutes } from "@/config/navigation";
import type { Paginated } from "@/core/api/types";
import { can, type CurrentUser } from "@/core/auth/user";
import { Pagination } from "@/components/common/pagination";
import { ADMIN_PAGE_SIZE, adminEventsHref, hasFilters, type AdminEventsQuery } from "../query";
import type { EventAdmin } from "../schema";
import { EventFilters } from "./event-filters";
import { EventList } from "./event-list";

type AdminEventsProps = {
  user: CurrentUser;
  query: AdminEventsQuery;
  events: Paginated<EventAdmin>;
};

function EmptyEvents({ filtered, canWrite }: Readonly<{ filtered: boolean; canWrite: boolean }>) {
  const t = useTranslations("Admin.events");

  if (filtered) {
    return (
      <EmptyState
        icon={SearchXIcon}
        title={t("empty.filteredTitle")}
        description={t("empty.filteredDescription")}
        action={{ href: adminRoutes.events, label: t("empty.clearFilters") }}
      />
    );
  }
  if (canWrite) {
    return (
      <EmptyState
        icon={CalendarPlusIcon}
        title={t("empty.firstTitle")}
        description={t("empty.firstDescription")}
        action={{ href: adminRoutes.newEvent, label: t("new") }}
      />
    );
  }
  return <EmptyState title={t("empty.noneTitle")} description={t("empty.noneDescription")} />;
}

/** Liste des événements du back-office : en-tête, filtres, tableau et pagination. */
export function AdminEvents({ user, query, events }: Readonly<AdminEventsProps>) {
  const t = useTranslations("Admin.events");
  const canWrite = can(user, "events:write");
  const totalPages = Math.ceil(events.total / ADMIN_PAGE_SIZE);

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[28px] leading-tight font-extrabold">{t("title")}</h1>
          <p className="text-muted-foreground mt-1 max-w-[640px]">{t("description")}</p>
        </div>
        {canWrite && (
          <ButtonLink href={adminRoutes.newEvent} className="shrink-0 self-start">
            <PlusIcon aria-hidden className="size-4" />
            {t("new")}
          </ButtonLink>
        )}
      </div>
      <EventFilters query={query} />
      {events.total === 0 ? (
        <EmptyEvents filtered={hasFilters(query)} canWrite={canWrite} />
      ) : (
        <>
          <p className="text-muted-foreground mb-2 text-sm tabular-nums">
            {t("list.results", { count: events.total })}
          </p>
          <EventList events={events.items} page={query.page} />
          <Pagination
            page={query.page}
            totalPages={totalPages}
            hrefFor={(page) => adminEventsHref({ ...query, page })}
          />
        </>
      )}
    </>
  );
}

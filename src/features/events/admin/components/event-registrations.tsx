import { DownloadIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { EmptyState } from "@/components/common/empty-state";
import { Pagination } from "@/components/common/pagination";
import { adminRoutes } from "@/config/navigation";
import { ADMIN_LINK, AdminPageHeader } from "@/core/admin/admin-page";
import { ADMIN_PAGE_SIZE } from "@/core/admin/content/status";
import { RecordTable } from "@/core/admin/record-table";
import type { Paginated } from "@/core/api/types";
import { getPathname } from "@/i18n/navigation";
import { formatDate, formatTime } from "@/lib/dates";
import type { Registration } from "../../registration/schema";
import type { EventAdmin } from "../schema";

type EventRegistrationsProps = {
  event: EventAdmin;
  registrations: Paginated<Registration>;
  page: number;
  /** `personal-data:export` : lien d'export CSV. */
  canExport: boolean;
};

/** Les inscrits d'un événement (mode « Formulaire interne »), et leur export. */
export function EventRegistrations({
  event,
  registrations,
  page,
  canExport,
}: Readonly<EventRegistrationsProps>) {
  const t = useTranslations("Admin.events.registrations");
  const locale = useLocale();
  const places =
    event.capacity === null
      ? t("countUnlimited", { count: registrations.total })
      : t("count", { count: registrations.total, capacity: event.capacity });

  return (
    <div className="flex flex-col">
      <AdminPageHeader
        title={t("title", { title: event.title })}
        description={places}
        back={{ href: adminRoutes.event(event.id), label: t("back") }}
        action={
          canExport &&
          registrations.total > 0 && (
            <a
              href={getPathname({ href: adminRoutes.registrationsExport(event.id), locale })}
              download
              className={ADMIN_LINK}
            >
              <DownloadIcon aria-hidden className="size-4" />
              {t("export")}
            </a>
          )
        }
      />
      {registrations.total === 0 ? (
        <EmptyState title={t("emptyTitle")} description={t("emptyDescription")} />
      ) : (
        <>
          <RecordTable
            items={registrations.items}
            caption={t("caption", { page })}
            titleHeader={t("name")}
            titleOf={(registration) => registration.fullName}
            columns={[
              { header: t("email"), cell: (registration) => registration.email },
              { header: t("phone"), cell: (registration) => registration.phone },
              {
                header: t("createdAt"),
                nowrap: true,
                cell: (registration) =>
                  t("dateTime", {
                    date: formatDate(registration.createdAt),
                    time: formatTime(registration.createdAt),
                  }),
              },
            ]}
          />
          <Pagination
            page={page}
            totalPages={Math.ceil(registrations.total / ADMIN_PAGE_SIZE)}
            hrefFor={(target) => `${adminRoutes.registrations(event.id)}?page=${target}`}
          />
        </>
      )}
    </div>
  );
}

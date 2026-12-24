import { DownloadIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { ContentListPage } from "@/core/admin/content/content-list";
import { SearchForm, TabLinks } from "@/core/admin/list-filters";
import { RecordTable } from "@/core/admin/record-table";
import { adminRoutes } from "@/config/navigation";
import type { Paginated } from "@/core/api/types";
import { can, type CurrentUser } from "@/core/auth/user";
import { getPathname } from "@/i18n/navigation";
import { formatDate } from "@/lib/dates";
import { membershipStatusSchema, type MembershipRequest } from "../../schema";
import {
  adminMembershipHref,
  MEMBERSHIP_STATUS_PARAMS,
  membershipExportHref,
  type AdminMembershipQuery,
} from "../query";
import { MembershipBadge } from "./membership-badge";

type AdminMembershipsProps = {
  user: CurrentUser;
  query: AdminMembershipQuery;
  requests: Paginated<MembershipRequest>;
};

const statusParam = (query: AdminMembershipQuery) =>
  Object.entries(MEMBERSHIP_STATUS_PARAMS).find(([, status]) => status === query.status)?.[0];

/** Filtres : statut, recherche, et l'export CSV de la sélection. */
function MembershipFilters({
  query,
  canExport,
}: Readonly<{ query: AdminMembershipQuery; canExport: boolean }>) {
  const t = useTranslations("Admin.membership");
  const locale = useLocale();
  const { status, q } = query;

  return (
    <div className="mb-6 flex flex-col gap-4">
      <TabLinks
        label={t("filters.status")}
        values={membershipStatusSchema.codes}
        current={status}
        hrefFor={(value) => adminMembershipHref({ status: value, q })}
        labelFor={(value) => (value ? t(`filters.statuses.${value}`) : t("filters.all"))}
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchForm
          id="membership-search"
          q={q}
          placeholder={t("filters.searchPlaceholder")}
          keep={{ statut: statusParam(query) }}
        />
        {canExport && (
          // Un fichier, pas une page : lien direct vers la route d'export.
          <a
            href={getPathname({ href: membershipExportHref(status), locale })}
            download
            className="text-primary inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
          >
            <DownloadIcon aria-hidden className="size-4" />
            {t("export")}
          </a>
        )}
      </div>
    </div>
  );
}

/** Liste des demandes d'adhésion. */
export function AdminMemberships({ user, query, requests }: Readonly<AdminMembershipsProps>) {
  const t = useTranslations("Admin.membership");
  const canExport = can(user, "personal-data:export");

  return (
    <ContentListPage
      namespace="Admin.membership"
      listHref={adminRoutes.memberships}
      filters={<MembershipFilters query={query} canExport={canExport} />}
      filtered={Boolean(query.status || query.q)}
      total={requests.total}
      page={query.page}
      hrefFor={(page) => adminMembershipHref({ ...query, page })}
    >
      <RecordTable
        items={requests.items}
        caption={t("list.caption", { page: query.page })}
        titleHeader={t("list.name")}
        titleOf={(request) => `${request.firstName} ${request.lastName}`}
        hrefFor={(request) => adminRoutes.membership(request.id)}
        columns={[
          { header: t("list.city"), cell: (request) => request.city },
          { header: t("list.aiLevel"), cell: (request) => request.aiLevel },
          {
            header: t("list.createdAt"),
            nowrap: true,
            cell: (request) => formatDate(request.createdAt),
          },
        ]}
        badge={(request) => <MembershipBadge status={request.status} />}
      />
    </ContentListPage>
  );
}

import { useTranslations } from "next-intl";
import { adminRoutes } from "@/config/navigation";
import { ContentListPage } from "@/core/admin/content/content-list";
import { FilterLinks, SearchForm, TabLinks } from "@/core/admin/list-filters";
import { RecordTable } from "@/core/admin/record-table";
import type { Paginated } from "@/core/api/types";
import { formatDate } from "@/lib/dates";
import { messageKindSchema, messageStatusSchema, type ContactMessage } from "../../schema";
import { adminMessagesHref, keptParams, type AdminMessagesQuery } from "../query";
import { MessageBadge } from "./message-badge";

type AdminMessagesProps = {
  query: AdminMessagesQuery;
  messages: Paginated<ContactMessage>;
};

/** Filtres : statut, recherche, type (contact ou partenariat). */
function MessageFilters({ query }: Readonly<{ query: AdminMessagesQuery }>) {
  const t = useTranslations("Admin.messages");
  const { status, kind, q } = query;

  return (
    <div className="mb-6 flex flex-col gap-4">
      <TabLinks
        label={t("filters.status")}
        values={messageStatusSchema.codes}
        current={status}
        hrefFor={(value) => adminMessagesHref({ status: value, kind, q })}
        labelFor={(value) => (value ? t(`filters.statuses.${value}`) : t("filters.all"))}
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchForm
          id="message-search"
          q={q}
          placeholder={t("filters.searchPlaceholder")}
          keep={keptParams(query)}
        />
        <FilterLinks
          label={t("filters.kind")}
          values={[undefined, ...messageKindSchema.codes]}
          current={kind}
          hrefFor={(value) => adminMessagesHref({ status, kind: value, q })}
          labelFor={(value) => (value ? t(`kinds.${value}`) : t("filters.allKinds"))}
        />
      </div>
    </div>
  );
}

/** Boîte de réception : messages de contact et demandes de partenariat. */
export function AdminMessages({ query, messages }: Readonly<AdminMessagesProps>) {
  const t = useTranslations("Admin.messages");

  return (
    <ContentListPage
      namespace="Admin.messages"
      listHref={adminRoutes.messages}
      filters={<MessageFilters query={query} />}
      filtered={Boolean(query.status || query.kind || query.q)}
      total={messages.total}
      page={query.page}
      hrefFor={(page) => adminMessagesHref({ ...query, page })}
    >
      <RecordTable
        items={messages.items}
        caption={t("list.caption", { page: query.page })}
        titleHeader={t("list.from")}
        titleOf={(message) => message.organization ?? message.fullName}
        hrefFor={(message) => adminRoutes.message(message.id)}
        columns={[
          { header: t("list.kind"), cell: (message) => t(`kinds.${message.kind}`) },
          {
            header: t("list.subject"),
            cell: (message) => message.subject ?? message.partnershipType,
          },
          {
            header: t("list.createdAt"),
            nowrap: true,
            cell: (message) => formatDate(message.createdAt),
          },
        ]}
        badge={(message) => <MessageBadge status={message.status} />}
      />
    </ContentListPage>
  );
}

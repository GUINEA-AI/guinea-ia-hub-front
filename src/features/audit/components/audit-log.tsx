import { useTranslations } from "next-intl";
import { ToneBadge, type Tone } from "@/components/common/tone-badge";
import { EmptyState } from "@/components/common/empty-state";
import { Pagination } from "@/components/common/pagination";
import { AdminPageHeader } from "@/core/admin/admin-page";
import { ADMIN_PAGE_SIZE } from "@/core/admin/content/status";
import { FilterLinks, SearchForm } from "@/core/admin/list-filters";
import { RecordTable } from "@/core/admin/record-table";
import type { Paginated } from "@/core/api/types";
import { Link } from "@/i18n/navigation";
import { formatDate, formatTime } from "@/lib/dates";
import { auditHref, type AuditQuery } from "../query";
import { AUDIT_LEVELS, type AuditEntry } from "../schema";

const TONES: Record<string, Tone> = { Info: "neutral", Avertissement: "gold", Critique: "red" };

type AuditLogProps = { query: AuditQuery; entries: Paginated<AuditEntry> };

/** Journal d'audit : qui a fait quoi, quand, et avec quel résultat. */
export function AuditLog({ query, entries }: Readonly<AuditLogProps>) {
  const t = useTranslations("Admin.audit");
  const { actor, level, module } = query;

  return (
    <>
      <AdminPageHeader title={t("title")} description={t("description")} />
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchForm
          id="audit-search"
          q={actor}
          placeholder={t("searchPlaceholder")}
          keep={{ niveau: level, module }}
        />
        <FilterLinks
          label={t("level")}
          values={[undefined, ...AUDIT_LEVELS]}
          current={level}
          hrefFor={(value) => auditHref({ actor, level: value, module })}
          labelFor={(value) => value ?? t("allLevels")}
        />
      </div>
      {module && (
        <p className="mb-4 text-sm">
          {t("moduleFilter", { module })}{" "}
          <Link href={auditHref({ actor, level })} className="text-primary font-semibold underline">
            {t("clearModule")}
          </Link>
        </p>
      )}
      {entries.total === 0 ? (
        <EmptyState title={t("emptyTitle")} description={t("emptyDescription")} />
      ) : (
        <>
          <RecordTable
            items={entries.items}
            caption={t("caption", { page: query.page })}
            titleHeader={t("action")}
            titleOf={(entry) =>
              entry.resource ? `${entry.action} : ${entry.resource}` : entry.action
            }
            columns={[
              {
                header: t("module"),
                cell: (entry) => (
                  <Link
                    href={auditHref({ actor, level, module: entry.module })}
                    className="underline-offset-4 hover:underline"
                  >
                    {entry.module}
                  </Link>
                ),
              },
              { header: t("actor"), cell: (entry) => entry.actor },
              {
                header: t("at"),
                nowrap: true,
                cell: (entry) =>
                  t("dateTime", { date: formatDate(entry.at), time: formatTime(entry.at) }),
              },
              { header: t("result"), cell: (entry) => entry.result },
            ]}
            badge={(entry) => (
              <ToneBadge tone={TONES[entry.level] ?? "neutral"}>{entry.level}</ToneBadge>
            )}
          />
          <Pagination
            page={query.page}
            totalPages={Math.ceil(entries.total / ADMIN_PAGE_SIZE)}
            hrefFor={(page) => auditHref({ ...query, page })}
          />
        </>
      )}
    </>
  );
}

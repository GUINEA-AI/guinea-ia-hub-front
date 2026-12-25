import { PlusIcon, SearchXIcon, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/common/button-link";
import { EmptyState } from "@/components/common/empty-state";
import { Pagination } from "@/components/common/pagination";
import { AdminPageHeader } from "../admin-page";
import { ADMIN_PAGE_SIZE } from "./status";

/** Ressources dont les textes suivent le même modèle : `title`, `description`, `new`, `list.results`, `empty.*`. */
export type ContentNamespace =
  "Admin.events" | "Admin.news" | "Admin.membership" | "Admin.messages" | "Admin.users";

type ContentListPageProps = {
  namespace: ContentNamespace;
  /** Liste sans filtre : le lien « Effacer les filtres ». */
  listHref: string;
  /** Création permise : bouton à droite du titre et invitation sur la liste vide. */
  create?: { href: string; icon: LucideIcon };
  filters: ReactNode;
  /** Un filtre est actif : la liste vide propose de les effacer. */
  filtered: boolean;
  total: number;
  page: number;
  hrefFor: (page: number) => string;
  children: ReactNode;
};

function EmptyList({
  namespace,
  listHref,
  create,
  filtered,
}: Readonly<Pick<ContentListPageProps, "namespace" | "listHref" | "create" | "filtered">>) {
  const t = useTranslations(namespace);

  if (filtered) {
    return (
      <EmptyState
        icon={SearchXIcon}
        title={t("empty.filteredTitle")}
        description={t("empty.filteredDescription")}
        action={{ href: listHref, label: t("empty.clearFilters") }}
      />
    );
  }
  if (create) {
    return (
      <EmptyState
        icon={create.icon}
        title={t("empty.firstTitle")}
        description={t("empty.firstDescription")}
        action={{ href: create.href, label: t("new") }}
      />
    );
  }
  return <EmptyState title={t("empty.noneTitle")} description={t("empty.noneDescription")} />;
}

/** Liste d'un contenu du back-office : en-tête, filtres, nombre de résultats, liste et pagination. */
export function ContentListPage({
  filters,
  total,
  page,
  hrefFor,
  children,
  ...empty
}: Readonly<ContentListPageProps>) {
  const t = useTranslations(empty.namespace);
  const { create } = empty;

  return (
    <>
      <AdminPageHeader
        title={t("title")}
        description={t("description")}
        action={
          create && (
            <ButtonLink href={create.href}>
              <PlusIcon aria-hidden className="size-4" />
              {t("new")}
            </ButtonLink>
          )
        }
      />
      {filters}
      {total === 0 ? (
        <EmptyList {...empty} />
      ) : (
        <>
          <p className="text-muted-foreground mb-2 text-sm tabular-nums">
            {t("list.results", { count: total })}
          </p>
          {children}
          <Pagination
            page={page}
            totalPages={Math.ceil(total / ADMIN_PAGE_SIZE)}
            hrefFor={hrefFor}
          />
        </>
      )}
    </>
  );
}

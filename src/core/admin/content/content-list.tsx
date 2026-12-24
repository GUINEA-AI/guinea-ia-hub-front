import { PlusIcon, SearchXIcon, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/common/button-link";
import { EmptyState } from "@/components/common/empty-state";
import { Pagination } from "@/components/common/pagination";
import { AdminPageHeader } from "../admin-page";
import { ADMIN_PAGE_SIZE } from "./status";

type EmptyTexts = { title: string; description: string };

type ContentListPageProps = {
  title: string;
  description: string;
  /** Création permise : bouton à droite du titre et invitation sur la liste vide. */
  create?: { href: string; label: string; icon: LucideIcon };
  filters: ReactNode;
  total: number;
  page: number;
  /** « 12 événements » */
  results: string;
  hrefFor: (page: number) => string;
  /** Liste vide : à cause des filtres (avec le lien qui les efface), ou vraiment vide. */
  empty: {
    filtered?: EmptyTexts & { clearHref: string; clearLabel: string };
    first: EmptyTexts;
    none: EmptyTexts;
  };
  children: ReactNode;
};

function EmptyList({ create, empty }: Readonly<Pick<ContentListPageProps, "create" | "empty">>) {
  if (empty.filtered) {
    const { clearHref, clearLabel, ...texts } = empty.filtered;
    return (
      <EmptyState icon={SearchXIcon} {...texts} action={{ href: clearHref, label: clearLabel }} />
    );
  }
  if (create) {
    return (
      <EmptyState
        icon={create.icon}
        {...empty.first}
        action={{ href: create.href, label: create.label }}
      />
    );
  }
  return <EmptyState {...empty.none} />;
}

/** Liste d'un contenu du back-office : en-tête, filtres, nombre de résultats, liste et pagination. */
export function ContentListPage({
  title,
  description,
  create,
  filters,
  total,
  page,
  results,
  hrefFor,
  empty,
  children,
}: Readonly<ContentListPageProps>) {
  return (
    <>
      <AdminPageHeader
        title={title}
        description={description}
        action={
          create && (
            <ButtonLink href={create.href}>
              <PlusIcon aria-hidden className="size-4" />
              {create.label}
            </ButtonLink>
          )
        }
      />
      {filters}
      {total === 0 ? (
        <EmptyList create={create} empty={empty} />
      ) : (
        <>
          <p className="text-muted-foreground mb-2 text-sm tabular-nums">{results}</p>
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

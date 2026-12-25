import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";

export type RecordColumn<Item> = {
  header: string;
  cell: (item: Item) => ReactNode;
  nowrap?: boolean;
};

type RecordTableProps<Item extends { id: string }> = {
  items: readonly Item[];
  caption: string;
  /** Intitulé de la première colonne (« Titre », « Nom »). */
  titleHeader: string;
  titleOf: (item: Item) => string;
  /** Page de l'élément dans le back-office ; sans page, l'intitulé reste du texte. */
  hrefFor?: (item: Item) => string;
  /** Colonnes entre l'intitulé et le statut ; sur mobile, leurs valeurs séparées par « · ». */
  columns: readonly RecordColumn<Item>[];
  /** Badge de statut ; sans statut, pas de colonne. */
  badge?: (item: Item) => ReactNode;
  /** Dernière colonne, sans intitulé visible (lien vers le site…). */
  trailing?: (item: Item) => ReactNode;
};

const TITLE_LINK = "hover:text-primary font-semibold underline-offset-4 hover:underline";
const HEAD = "px-5 py-3.5 font-semibold";
const CELL = "px-5 py-4 align-middle";

/**
 * Les éléments d'une liste du back-office : un tableau quand la liste dispose d'au moins 56rem
 * (896 px), des lignes empilées en dessous. Le seuil suit la largeur de la liste, pas celle de
 * l'écran : à 1024 px, la barre latérale ne laisse qu'environ 700 px. Pas de défilement horizontal.
 */
function Title<Item>({
  item,
  titleOf,
  hrefFor,
}: Readonly<{ item: Item; titleOf: (item: Item) => string; hrefFor?: (item: Item) => string }>) {
  if (!hrefFor) return <span className="font-semibold">{titleOf(item)}</span>;
  return (
    <Link href={hrefFor(item)} className={TITLE_LINK}>
      {titleOf(item)}
    </Link>
  );
}

export function RecordTable<Item extends { id: string }>({
  items,
  caption,
  titleHeader,
  titleOf,
  hrefFor,
  columns,
  badge,
  trailing,
}: Readonly<RecordTableProps<Item>>) {
  const t = useTranslations("Admin.content.list");

  return (
    <div className="bg-card @container overflow-hidden rounded-lg border">
      <table className="hidden w-full text-sm @4xl:table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="text-muted-foreground text-left text-xs tracking-wider uppercase">
            <th scope="col" className={HEAD}>
              {titleHeader}
            </th>
            {columns.map((column) => (
              <th key={column.header} scope="col" className={HEAD}>
                {column.header}
              </th>
            ))}
            {badge && (
              <th scope="col" className={HEAD}>
                {t("status")}
              </th>
            )}
            {trailing && (
              <th scope="col" className={HEAD}>
                <span className="sr-only">{t("actions")}</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="hover:bg-secondary/50 border-t">
              <th scope="row" className={`${CELL} text-left`}>
                <Title item={item} titleOf={titleOf} hrefFor={hrefFor} />
              </th>
              {columns.map((column) => (
                <td
                  key={column.header}
                  className={column.nowrap ? `${CELL} whitespace-nowrap` : CELL}
                >
                  {column.cell(item)}
                </td>
              ))}
              {badge && <td className={CELL}>{badge(item)}</td>}
              {trailing && <td className={`${CELL} text-right`}>{trailing(item)}</td>}
            </tr>
          ))}
        </tbody>
      </table>

      <ul aria-label={caption} className="divide-y @4xl:hidden">
        {items.map((item) => (
          <li key={item.id} className="flex flex-col gap-2 p-4">
            <Title item={item} titleOf={titleOf} hrefFor={hrefFor} />
            <p className="text-muted-foreground text-sm">
              {columns.map((column, index) => (
                <span key={column.header}>
                  {index > 0 && " · "}
                  {column.cell(item)}
                </span>
              ))}
            </p>
            {(badge || trailing) && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                {badge?.(item)}
                {trailing?.(item)}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

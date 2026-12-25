import { ExternalLinkIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { Status } from "@/core/api/types";
import { Link } from "@/i18n/navigation";
import { StatusBadge } from "./status-badge";

type Row = Readonly<{ id: string; title: string; status: Status }>;

export type ContentColumn<Item> = {
  header: string;
  cell: (item: Item) => ReactNode;
  nowrap?: boolean;
};

type ContentTableProps<Item extends Row> = {
  items: readonly Item[];
  caption: string;
  /** Page du contenu dans le back-office. */
  hrefFor: (item: Item) => string;
  /** Page publique, liée quand le contenu est publié. */
  publicHrefFor: (item: Item) => string;
  /** Colonnes entre le titre et le statut ; sur mobile, leurs valeurs séparées par « · ». */
  columns: readonly ContentColumn<Item>[];
};

const TITLE_LINK = "hover:text-primary font-semibold underline-offset-4 hover:underline";
const HEAD = "px-5 py-3.5 font-semibold";
const CELL = "px-5 py-4 align-middle";

/** « Voir sur le site », pour un contenu publié : sa page publique, dans un nouvel onglet. */
function PublicLink({ title, href }: Readonly<{ title: string; href: string }>) {
  const t = useTranslations("Admin.content.list");

  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener"
      // Le nom accessible reprend le texte visible et précise le contenu et le nouvel onglet.
      aria-label={t("viewOnSiteLabel", { title })}
      className="text-primary inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap underline-offset-4 hover:underline"
    >
      <ExternalLinkIcon aria-hidden className="size-4" />
      {t("viewOnSite")}
    </Link>
  );
}

/**
 * Les contenus d'une page : un tableau quand la liste dispose d'au moins 56rem (896 px), des lignes
 * empilées en dessous. Le seuil suit la largeur de la liste, pas celle de l'écran : à 1024 px, la
 * barre latérale ne laisse qu'environ 700 px. Pas de défilement horizontal, même à 360 px.
 */
export function ContentTable<Item extends Row>({
  items,
  caption,
  hrefFor,
  publicHrefFor,
  columns,
}: Readonly<ContentTableProps<Item>>) {
  const t = useTranslations("Admin.content.list");
  const publicLink = (item: Item) =>
    item.status === "published" && <PublicLink title={item.title} href={publicHrefFor(item)} />;

  return (
    <div className="bg-card @container overflow-hidden rounded-lg border">
      <table className="hidden w-full text-sm @4xl:table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="text-muted-foreground text-left text-xs tracking-wider uppercase">
            <th scope="col" className={HEAD}>
              {t("title")}
            </th>
            {columns.map((column) => (
              <th key={column.header} scope="col" className={HEAD}>
                {column.header}
              </th>
            ))}
            <th scope="col" className={HEAD}>
              {t("status")}
            </th>
            <th scope="col" className={HEAD}>
              <span className="sr-only">{t("actions")}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="hover:bg-secondary/50 border-t">
              <th scope="row" className={`${CELL} text-left`}>
                <Link href={hrefFor(item)} className={TITLE_LINK}>
                  {item.title}
                </Link>
              </th>
              {columns.map((column) => (
                <td
                  key={column.header}
                  className={column.nowrap ? `${CELL} whitespace-nowrap` : CELL}
                >
                  {column.cell(item)}
                </td>
              ))}
              <td className={CELL}>
                <StatusBadge status={item.status} />
              </td>
              <td className={`${CELL} text-right`}>{publicLink(item)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul aria-label={caption} className="divide-y @4xl:hidden">
        {items.map((item) => (
          <li key={item.id} className="flex flex-col gap-2 p-4">
            <Link href={hrefFor(item)} className={TITLE_LINK}>
              {item.title}
            </Link>
            <p className="text-muted-foreground text-sm">
              {columns.map((column, index) => (
                <span key={column.header}>
                  {index > 0 && " · "}
                  {column.cell(item)}
                </span>
              ))}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <StatusBadge status={item.status} />
              {publicLink(item)}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

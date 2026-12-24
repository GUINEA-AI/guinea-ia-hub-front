import { ExternalLinkIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { Status } from "@/core/api/types";
import { Link } from "@/i18n/navigation";
import { RecordTable, type RecordColumn } from "../record-table";
import { StatusBadge } from "./status-badge";

type Row = Readonly<{ id: string; title: string; status: Status }>;

type ContentTableProps<Item extends Row> = {
  items: readonly Item[];
  caption: string;
  /** Page du contenu dans le back-office. */
  hrefFor: (item: Item) => string;
  /** Page publique, liée quand le contenu est publié. */
  publicHrefFor: (item: Item) => string;
  columns: readonly RecordColumn<Item>[];
};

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

/** Les contenus publiables d'une page : titre, colonnes, statut de publication, lien public. */
export function ContentTable<Item extends Row>({
  publicHrefFor,
  ...table
}: Readonly<ContentTableProps<Item>>) {
  const t = useTranslations("Admin.content.list");

  return (
    <RecordTable
      {...table}
      titleHeader={t("title")}
      titleOf={(item) => item.title}
      badge={(item) => <StatusBadge status={item.status} />}
      trailing={(item) =>
        item.status === "published" && <PublicLink title={item.title} href={publicHrefFor(item)} />
      }
    />
  );
}

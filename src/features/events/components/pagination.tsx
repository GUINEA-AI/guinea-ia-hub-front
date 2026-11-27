import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

type PaginationProps = {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
};

// Liens soulignés, comme les parcours de l'accueil.
const LINK =
  "text-primary inline-flex items-center gap-1 font-semibold underline underline-offset-4 hover:no-underline";

// Générique, mais seul l'agenda l'utilise : il passera dans components/common/ en S5, avec les
// actualités comme second usage (règle n° 3).
export function Pagination({ page, totalPages, hrefFor }: Readonly<PaginationProps>) {
  const t = useTranslations("Common.pagination");

  if (totalPages <= 1) return null;
  return (
    <nav
      aria-label={t("label")}
      className="mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-4 text-sm"
    >
      <span>
        {page > 1 && (
          <Link href={hrefFor(page - 1)} className={LINK}>
            <ChevronLeftIcon aria-hidden className="size-4" />
            {t("previous")}
          </Link>
        )}
      </span>
      <p className="text-muted-foreground tabular-nums">
        {t("status", { page, total: totalPages })}
      </p>
      <span className="justify-self-end">
        {page < totalPages && (
          <Link href={hrefFor(page + 1)} className={LINK}>
            {t("next")}
            <ChevronRightIcon aria-hidden className="size-4" />
          </Link>
        )}
      </span>
    </nav>
  );
}

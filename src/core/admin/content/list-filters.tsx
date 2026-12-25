import { SearchIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Input } from "@/components/ui/input";
import type { Status } from "@/core/api/types";
import { Link } from "@/i18n/navigation";
import { STATUS_PARAMS } from "./status";

const STATUSES: readonly Status[] = Object.values(STATUS_PARAMS);

// Onglets soulignés, comme ceux de l'agenda. Ce sont des liens : un filtre a son URL, se partage
// et suit le bouton Retour.
const STATUS_LINK =
  "text-muted-foreground hover:text-foreground aria-[current=page]:text-primary after:bg-primary relative inline-flex min-h-11 items-center whitespace-nowrap text-sm font-semibold after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:opacity-0 aria-[current=page]:after:opacity-100";

/** Liens discrets des filtres secondaires (période, catégorie), à côté de la recherche. */
export const FILTER_LINK =
  "text-muted-foreground hover:text-foreground aria-[current=page]:bg-secondary aria-[current=page]:text-foreground inline-flex h-9 items-center rounded-md px-3 text-sm font-medium whitespace-nowrap";

export const currentPage = (active: boolean) => (active ? "page" : undefined);

type StatusTabsProps = {
  status: Status | undefined;
  hrefFor: (status: Status | undefined) => string;
};

/** Filtre par statut de publication des listes du back-office. */
export function StatusTabs({ status, hrefFor }: Readonly<StatusTabsProps>) {
  const t = useTranslations("Admin.filters");

  return (
    // Sur mobile, les cinq onglets se répartissent la largeur : ils tiennent à 360 px. Plus
    // étroit, la bande défile.
    <nav aria-label={t("status")} className="-mx-1 overflow-x-auto px-1">
      <ul className="flex justify-between gap-3 border-b sm:justify-start sm:gap-6">
        {[undefined, ...STATUSES].map((value) => (
          <li key={value ?? "all"}>
            <Link
              href={hrefFor(value)}
              aria-current={currentPage(value === status)}
              className={STATUS_LINK}
            >
              {value ? t(`statuses.${value}`) : t("allStatuses")}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

type SearchFormProps = {
  id: string;
  q: string;
  placeholder: string;
  /** Les autres filtres actifs, conservés par la recherche : `{ statut: "brouillon" }`. */
  keep: Readonly<Record<string, string | undefined>>;
};

/**
 * Recherche d'une liste. Sans `action`, le formulaire revient sur la page courante et repart de la
 * page 1. Un seul champ : la touche Entrée l'envoie, sans bouton.
 */
export function SearchForm({ id, q, placeholder, keep }: Readonly<SearchFormProps>) {
  const t = useTranslations("Admin.filters");

  return (
    <form role="search" className="relative w-full sm:max-w-[360px]">
      <label htmlFor={id} className="sr-only">
        {t("search")}
      </label>
      <SearchIcon
        aria-hidden
        className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
      />
      <Input
        id={id}
        name="q"
        type="search"
        defaultValue={q}
        maxLength={100}
        placeholder={placeholder}
        className="bg-card h-10 pl-9"
      />
      {Object.entries(keep).map(
        ([name, value]) => value && <input key={name} type="hidden" name={name} value={value} />,
      )}
    </form>
  );
}

/** Filtres secondaires : des liens, le premier pour « tous ». */
export function FilterLinks<Value extends string>({
  label,
  values,
  current,
  hrefFor,
  labelFor,
}: Readonly<{
  label: string;
  values: readonly (Value | undefined)[];
  current: Value | undefined;
  hrefFor: (value: Value | undefined) => string;
  labelFor: (value: Value | undefined) => ReactNode;
}>) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-1">
        {values.map((value) => (
          <li key={value ?? "all"}>
            <Link
              href={hrefFor(value)}
              aria-current={currentPage(value === current)}
              className={FILTER_LINK}
            >
              {labelFor(value)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

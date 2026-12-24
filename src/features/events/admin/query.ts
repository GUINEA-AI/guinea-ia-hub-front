import { z } from "zod";
import { adminRoutes } from "@/config/navigation";
import {
  pageQuerySchema,
  searchQuerySchema,
  statusParam,
  statusQuerySchema,
} from "@/core/admin/content/status";
import type { Status } from "@/core/api/types";
import type { EventPeriod } from "../period";

// Filtres de la liste du back-office, dans l'URL et en français, comme l'agenda public :
// /fr/admin/evenements?statut=brouillon&periode=a-venir&q=atelier&page=2.

const PERIOD_PARAMS = { "a-venir": "upcoming", passes: "past" } as const satisfies Record<
  string,
  EventPeriod
>;

export { ADMIN_PAGE_SIZE } from "@/core/admin/content/status";

type PeriodParam = keyof typeof PERIOD_PARAMS;

const invert = <Param extends string, Value extends string>(params: Record<Param, Value>) =>
  Object.fromEntries(Object.entries(params).map(([param, value]) => [value, param])) as Record<
    Value,
    Param
  >;
const PERIOD_TO_PARAM = invert(PERIOD_PARAMS);

/** Valeur de `?periode=` pour une période : `a-venir` pour `upcoming`. */
export const periodParam = (when: EventPeriod) => PERIOD_TO_PARAM[when];

// Un paramètre inconnu ou mal formé retombe sur la valeur par défaut, sans erreur.
const querySchema = z.object({
  statut: statusQuerySchema,
  periode: z
    .enum(Object.keys(PERIOD_PARAMS) as [PeriodParam])
    .optional()
    .catch(undefined),
  q: searchQuerySchema,
  page: pageQuerySchema,
});

export type AdminEventsQuery = {
  status?: Status;
  when?: EventPeriod;
  q: string;
  page: number;
};

export function parseAdminEventsQuery(
  searchParams: Readonly<Record<string, string | string[] | undefined>>,
): AdminEventsQuery {
  const { statut, periode, q, page } = querySchema.parse(searchParams);
  return {
    status: statut,
    when: periode && PERIOD_PARAMS[periode],
    q,
    page,
  };
}

/** Un filtre est actif (hors pagination) : la liste vide propose alors de les effacer. */
export function hasFilters({ status, when, q }: AdminEventsQuery): boolean {
  return Boolean(status || when || q);
}

/** Lien vers la liste, sans paramètre superflu : « /admin/evenements » sans filtre. */
export function adminEventsHref(query: Partial<AdminEventsQuery> = {}): string {
  const params = new URLSearchParams();
  if (query.status) params.set("statut", statusParam(query.status));
  if (query.when) params.set("periode", periodParam(query.when));
  if (query.q) params.set("q", query.q);
  if (query.page && query.page > 1) params.set("page", String(query.page));
  const search = params.toString();
  return search ? `${adminRoutes.events}?${search}` : adminRoutes.events;
}

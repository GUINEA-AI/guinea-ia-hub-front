import { z } from "zod";
import { adminRoutes } from "@/config/navigation";
import type { Status } from "@/core/api/types";
import type { EventPeriod } from "../period";

// Filtres de la liste du back-office, dans l'URL et en français, comme l'agenda public :
// /fr/admin/evenements?statut=brouillon&periode=a-venir&q=atelier&page=2.

export const STATUS_PARAMS = {
  brouillon: "draft",
  publie: "published",
  depublie: "unpublished",
  archive: "archived",
} as const satisfies Record<string, Status>;

const PERIOD_PARAMS = { "a-venir": "upcoming", passes: "past" } as const satisfies Record<
  string,
  EventPeriod
>;

export const ADMIN_PAGE_SIZE = 20;

/** Longueur maximale de la recherche acceptée par l'API. */
const MAX_SEARCH = 100;

type StatusParam = keyof typeof STATUS_PARAMS;
type PeriodParam = keyof typeof PERIOD_PARAMS;

const invert = <Param extends string, Value extends string>(params: Record<Param, Value>) =>
  Object.fromEntries(Object.entries(params).map(([param, value]) => [value, param])) as Record<
    Value,
    Param
  >;
const STATUS_TO_PARAM = invert(STATUS_PARAMS);
const PERIOD_TO_PARAM = invert(PERIOD_PARAMS);

/** Valeur de `?statut=` pour un statut : `brouillon` pour `draft`. */
export const statusParam = (status: Status) => STATUS_TO_PARAM[status];
/** Valeur de `?periode=` pour une période : `a-venir` pour `upcoming`. */
export const periodParam = (when: EventPeriod) => PERIOD_TO_PARAM[when];

// Un paramètre inconnu ou mal formé retombe sur la valeur par défaut, sans erreur.
const querySchema = z.object({
  statut: z
    .enum(Object.keys(STATUS_PARAMS) as [StatusParam])
    .optional()
    .catch(undefined),
  periode: z
    .enum(Object.keys(PERIOD_PARAMS) as [PeriodParam])
    .optional()
    .catch(undefined),
  q: z
    .string()
    .trim()
    .transform((q) => q.slice(0, MAX_SEARCH))
    .catch(""),
  page: z.coerce.number().int().min(1).catch(1),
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
    status: statut && STATUS_PARAMS[statut],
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

import { z } from "zod";
import { adminRoutes } from "@/config/navigation";
import { pageQuerySchema, searchQuerySchema } from "@/core/admin/content/status";
import type { MessageKind, MessageStatus } from "../schema";

// Filtres de la boîte de réception : /fr/admin/messages?type=partenariat&statut=nouveau&q=orange.

export const MESSAGE_STATUS_PARAMS = {
  nouveau: "new",
  "en-cours": "inProgress",
  traite: "done",
  archive: "archived",
} as const satisfies Record<string, MessageStatus>;

export const MESSAGE_KIND_PARAMS = {
  contact: "contact",
  partenariat: "partnership",
} as const satisfies Record<string, MessageKind>;

const invert = <Param extends string, Value extends string>(params: Record<Param, Value>) =>
  Object.fromEntries(Object.entries(params).map(([param, value]) => [value, param])) as Record<
    Value,
    Param
  >;
const STATUS_TO_PARAM = invert(MESSAGE_STATUS_PARAMS);
const KIND_TO_PARAM = invert(MESSAGE_KIND_PARAMS);

const paramOf = <Params extends Record<string, string>>(params: Params) =>
  z
    .enum(Object.keys(params) as [keyof Params & string, ...(keyof Params & string)[]])
    .optional()
    .catch(undefined)
    .transform((param) => param && (params[param] as Params[keyof Params]));

const querySchema = z.object({
  statut: paramOf(MESSAGE_STATUS_PARAMS),
  type: paramOf(MESSAGE_KIND_PARAMS),
  q: searchQuerySchema,
  page: pageQuerySchema,
});

export type AdminMessagesQuery = {
  status?: MessageStatus;
  kind?: MessageKind;
  q: string;
  page: number;
};

export function parseAdminMessagesQuery(
  searchParams: Readonly<Record<string, string | string[] | undefined>>,
): AdminMessagesQuery {
  const { statut, type, q, page } = querySchema.parse(searchParams);
  return { status: statut, kind: type, q, page };
}

/** Lien vers la boîte, sans paramètre superflu. */
export function adminMessagesHref(query: Partial<AdminMessagesQuery> = {}): string {
  const params = new URLSearchParams();
  if (query.kind) params.set("type", KIND_TO_PARAM[query.kind]);
  if (query.status) params.set("statut", STATUS_TO_PARAM[query.status]);
  if (query.q) params.set("q", query.q);
  if (query.page && query.page > 1) params.set("page", String(query.page));
  const search = params.toString();
  return search ? `${adminRoutes.messages}?${search}` : adminRoutes.messages;
}

/** Paramètres d'URL des filtres actifs, gardés par la recherche. */
export function keptParams({ status, kind }: AdminMessagesQuery) {
  return {
    type: kind && KIND_TO_PARAM[kind],
    statut: status && STATUS_TO_PARAM[status],
  };
}

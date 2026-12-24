import { z } from "zod";
import { adminRoutes } from "@/config/navigation";
import { pageQuerySchema, searchQuerySchema } from "@/core/admin/content/status";
import type { MembershipStatus } from "../schema";

// Filtres de la liste des demandes, dans l'URL : /fr/admin/adhesions?statut=nouvelle&q=diallo.

export const MEMBERSHIP_STATUS_PARAMS = {
  nouvelle: "new",
  acceptee: "accepted",
  refusee: "rejected",
} as const satisfies Record<string, MembershipStatus>;

type StatusParam = keyof typeof MEMBERSHIP_STATUS_PARAMS;

const TO_PARAM = Object.fromEntries(
  Object.entries(MEMBERSHIP_STATUS_PARAMS).map(([param, status]) => [status, param]),
) as Record<MembershipStatus, StatusParam>;

const querySchema = z.object({
  statut: z
    .enum(Object.keys(MEMBERSHIP_STATUS_PARAMS) as [StatusParam, ...StatusParam[]])
    .optional()
    .catch(undefined),
  q: searchQuerySchema,
  page: pageQuerySchema,
});

export type AdminMembershipQuery = { status?: MembershipStatus; q: string; page: number };

export function parseAdminMembershipQuery(
  searchParams: Readonly<Record<string, string | string[] | undefined>>,
): AdminMembershipQuery {
  const { statut, q, page } = querySchema.parse(searchParams);
  return { status: statut && MEMBERSHIP_STATUS_PARAMS[statut], q, page };
}

/** Lien vers la liste, sans paramètre superflu. */
export function adminMembershipHref(query: Partial<AdminMembershipQuery> = {}): string {
  const params = new URLSearchParams();
  if (query.status) params.set("statut", TO_PARAM[query.status]);
  if (query.q) params.set("q", query.q);
  if (query.page && query.page > 1) params.set("page", String(query.page));
  const search = params.toString();
  return search ? `${adminRoutes.memberships}?${search}` : adminRoutes.memberships;
}

/** Lien de l'export CSV, avec le statut filtré. */
export function membershipExportHref(status?: MembershipStatus): string {
  return status
    ? `${adminRoutes.membershipsExport}?statut=${TO_PARAM[status]}`
    : adminRoutes.membershipsExport;
}

import "server-only";
import { ADMIN_PAGE_SIZE } from "@/core/admin/content/status";
import { ApiError, type ApiFile } from "@/core/api/client";
import { pageQuery, paginatedSchema, type Paginated } from "@/core/api/types";
import { authorizedDownload, authorizedRequest } from "@/core/auth/dal";
import {
  membershipRequestSchema,
  membershipStatusSchema,
  type MembershipRequest,
  type MembershipStatus,
} from "../schema";
import type { AdminMembershipQuery } from "./query";
import type { MembershipUpdate } from "./schema";

// Demandes d'adhésion du back-office : appels authentifiés, jamais mis en cache.

const BASE_PATH = "/v1/admin/membership-requests";
const requestPath = (id: string) => `${BASE_PATH}/${encodeURIComponent(id)}`;

/** Une page de demandes, filtrée. */
export async function listMembershipRequests({
  q,
  status,
  page = 1,
}: Partial<AdminMembershipQuery> = {}): Promise<Paginated<MembershipRequest>> {
  const query = new URLSearchParams(pageQuery(page, ADMIN_PAGE_SIZE));
  if (q) query.set("q", q);
  if (status) query.set("status", membershipStatusSchema.labelOf(status));
  return authorizedRequest("GET", `${BASE_PATH}?${query}`, {
    schema: paginatedSchema(membershipRequestSchema),
  });
}

/** Une demande, ou `null` si l'identifiant est inconnu. */
export async function getMembershipRequest(id: string): Promise<MembershipRequest | null> {
  try {
    return await authorizedRequest("GET", requestPath(id), { schema: membershipRequestSchema });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

/** Change le statut ou la note interne. */
export async function updateMembershipRequest(
  id: string,
  changes: Partial<MembershipUpdate>,
): Promise<MembershipRequest> {
  return authorizedRequest("PATCH", requestPath(id), {
    schema: membershipRequestSchema,
    body: changes,
  });
}

/** Export CSV des demandes (tracé dans le journal du backend). */
export async function exportMembershipRequests(status?: MembershipStatus): Promise<ApiFile> {
  const query = status
    ? `?status=${encodeURIComponent(membershipStatusSchema.labelOf(status))}`
    : "";
  return authorizedDownload(`${BASE_PATH}/export${query}`);
}

import "server-only";
import { ADMIN_PAGE_SIZE } from "@/core/admin/content/status";
import { pageQuery, paginatedSchema, type Paginated } from "@/core/api/types";
import { authorizedRequest } from "@/core/auth/dal";
import type { AuditQuery } from "./query";
import { auditEntrySchema, type AuditEntry } from "./schema";

/** Une page du journal, des entrées les plus récentes aux plus anciennes. */
export async function listAuditEntries({
  actor,
  level,
  module,
  page = 1,
}: Partial<AuditQuery> = {}): Promise<Paginated<AuditEntry>> {
  const query = new URLSearchParams(pageQuery(page, ADMIN_PAGE_SIZE));
  if (actor) query.set("actor", actor);
  if (level) query.set("level", level);
  if (module) query.set("module", module);
  return authorizedRequest("GET", `/v1/admin/audit-logs?${query}`, {
    schema: paginatedSchema(auditEntrySchema),
  });
}

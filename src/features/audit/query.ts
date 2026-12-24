import { z } from "zod";
import { adminRoutes } from "@/config/navigation";
import { pageQuerySchema, searchQuerySchema } from "@/core/admin/content/status";
import { AUDIT_LEVELS, type AuditLevel } from "./schema";

// Filtres du journal, dans l'URL : /fr/admin/journal?q=diallo&niveau=Critique&module=Comptes.

const querySchema = z.object({
  q: searchQuerySchema,
  niveau: z.enum(AUDIT_LEVELS).optional().catch(undefined),
  module: z.string().trim().max(60).optional().catch(undefined),
  page: pageQuerySchema,
});

export type AuditQuery = { actor: string; level?: AuditLevel; module?: string; page: number };

export function parseAuditQuery(
  searchParams: Readonly<Record<string, string | string[] | undefined>>,
): AuditQuery {
  const { q, niveau, module, page } = querySchema.parse(searchParams);
  return { actor: q, level: niveau, module: module || undefined, page };
}

/** Lien vers le journal, sans paramètre superflu. */
export function auditHref(query: Partial<AuditQuery> = {}): string {
  const params = new URLSearchParams();
  if (query.actor) params.set("q", query.actor);
  if (query.level) params.set("niveau", query.level);
  if (query.module) params.set("module", query.module);
  if (query.page && query.page > 1) params.set("page", String(query.page));
  const search = params.toString();
  return search ? `${adminRoutes.audit}?${search}` : adminRoutes.audit;
}

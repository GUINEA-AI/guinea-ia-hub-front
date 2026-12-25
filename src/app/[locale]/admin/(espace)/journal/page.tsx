import { notFound } from "next/navigation";
import { adminMetadata, adminRoute } from "@/core/admin/admin-route";
import { ADMIN_PAGE_SIZE } from "@/core/admin/content/status";
import { listAuditEntries } from "@/features/audit/api";
import { AuditLog } from "@/features/audit/components/audit-log";
import { parseAuditQuery } from "@/features/audit/query";

export const generateMetadata = adminMetadata("Admin.audit");

export default adminRoute<PageProps<"/[locale]/admin/journal">>("audit:read", async ({ props }) => {
  const query = parseAuditQuery(await props.searchParams);
  const entries = await listAuditEntries(query);
  if (query.page > Math.max(Math.ceil(entries.total / ADMIN_PAGE_SIZE), 1)) notFound();
  return <AuditLog query={query} entries={entries} />;
});

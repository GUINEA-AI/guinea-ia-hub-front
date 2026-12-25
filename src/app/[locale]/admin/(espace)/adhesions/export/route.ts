import { csvExport } from "@/core/admin/export-route";
import { exportMembershipRequests } from "@/features/membership/admin/api";
import { MEMBERSHIP_STATUS_PARAMS } from "@/features/membership/admin/query";

/** Export CSV des demandes d'adhésion, avec le statut filtré dans la liste. */
export async function GET(request: Request): Promise<Response> {
  const param = new URL(request.url).searchParams.get("statut") ?? "";
  const status = MEMBERSHIP_STATUS_PARAMS[param as keyof typeof MEMBERSHIP_STATUS_PARAMS];
  return csvExport(["membership:read", "personal-data:export"], () =>
    exportMembershipRequests(status),
  );
}

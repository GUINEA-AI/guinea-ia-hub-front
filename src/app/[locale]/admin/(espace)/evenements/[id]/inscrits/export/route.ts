import { csvExport } from "@/core/admin/export-route";
import { exportRegistrations } from "@/features/events/admin/api";

/** Export CSV des inscrits d'un événement. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/[locale]/admin/evenements/[id]/inscrits/export">,
): Promise<Response> {
  const { id } = await params;
  return csvExport(["registrations:read", "personal-data:export"], () => exportRegistrations(id));
}

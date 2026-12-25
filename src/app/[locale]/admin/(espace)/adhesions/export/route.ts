import { ApiError } from "@/core/api/client";
import { getCurrentUser } from "@/core/auth/dal";
import { can } from "@/core/auth/user";
import { exportMembershipRequests } from "@/features/membership/admin/api";
import { MEMBERSHIP_STATUS_PARAMS } from "@/features/membership/admin/query";

/**
 * Export CSV des demandes d'adhésion, téléchargé depuis la liste. Données personnelles : il faut
 * `membership:read` et `personal-data:export`, revérifiés par le backend (qui trace l'export).
 */
export async function GET(request: Request): Promise<Response> {
  const user = await getCurrentUser();
  if (!user) return new Response("Session expirée.", { status: 401 });
  if (!can(user, "membership:read") || !can(user, "personal-data:export")) {
    return new Response("Accès refusé.", { status: 403 });
  }
  const param = new URL(request.url).searchParams.get("statut") ?? "";
  const status = MEMBERSHIP_STATUS_PARAMS[param as keyof typeof MEMBERSHIP_STATUS_PARAMS];
  try {
    const file = await exportMembershipRequests(status);
    return new Response(file.content, {
      headers: {
        "Content-Type": file.contentType,
        "Content-Disposition": `attachment; filename="${file.filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return new Response(error.message, { status: error.status ?? 502 });
  }
}

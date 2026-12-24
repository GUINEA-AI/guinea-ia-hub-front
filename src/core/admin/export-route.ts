import "server-only";
import { ApiError, type ApiFile } from "@/core/api/client";
import { getCurrentUser } from "@/core/auth/dal";
import { can, type Permission } from "@/core/auth/user";

/**
 * Réponse d'une route d'export CSV du back-office. Données personnelles : les permissions sont
 * revérifiées ici, puis par le backend, qui trace l'export.
 */
export async function csvExport(
  permissions: readonly Permission[],
  download: () => Promise<ApiFile>,
): Promise<Response> {
  const user = await getCurrentUser();
  if (!user) return new Response("Session expirée.", { status: 401 });
  if (!permissions.every((permission) => can(user, permission))) {
    return new Response("Accès refusé.", { status: 403 });
  }
  try {
    const file = await download();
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

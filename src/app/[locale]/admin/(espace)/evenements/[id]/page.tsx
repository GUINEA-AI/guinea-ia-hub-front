import { notFound } from "next/navigation";
import { adminMetadata, adminRoute } from "@/core/admin/admin-route";
import { can } from "@/core/auth/user";
import { getAdminEvent } from "@/features/events/admin/api";
import { EventEditor } from "@/features/events/admin/components/event-editor";

// Le titre de l'onglet reste générique : le lire demanderait un second appel authentifié.
export const generateMetadata = adminMetadata("Admin.events");

export default adminRoute<PageProps<"/[locale]/admin/evenements/[id]">>(
  "events:read",
  async ({ user, props }) => {
    const event = await getAdminEvent((await props.params).id);
    if (!event) notFound();
    return (
      <EventEditor
        event={event}
        canWrite={can(user, "events:write")}
        canPublish={can(user, "events:publish")}
        canUpload={can(user, "media:upload")}
        canViewRegistrations={can(user, "registrations:read")}
      />
    );
  },
);

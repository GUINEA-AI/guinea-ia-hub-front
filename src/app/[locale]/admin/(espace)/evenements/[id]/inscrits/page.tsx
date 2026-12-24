import { notFound } from "next/navigation";
import { adminMetadata, adminRoute } from "@/core/admin/admin-route";
import { pageQuerySchema } from "@/core/admin/content/status";
import { can } from "@/core/auth/user";
import { getAdminEvent, listRegistrations } from "@/features/events/admin/api";
import { EventRegistrations } from "@/features/events/admin/components/event-registrations";

export const generateMetadata = adminMetadata("Admin.events");

export default adminRoute<PageProps<"/[locale]/admin/evenements/[id]/inscrits">>(
  "registrations:read",
  async ({ user, props }) => {
    const [{ id }, searchParams] = await Promise.all([props.params, props.searchParams]);
    const page = pageQuerySchema.parse(searchParams.page);
    const event = await getAdminEvent(id);
    if (!event) notFound();
    const registrations = await listRegistrations(id, page);
    return (
      <EventRegistrations
        event={event}
        registrations={registrations}
        page={page}
        canExport={can(user, "personal-data:export")}
      />
    );
  },
);

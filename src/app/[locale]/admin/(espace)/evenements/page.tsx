import { notFound } from "next/navigation";
import { adminMetadata, adminRoute } from "@/core/admin/admin-route";
import { listAdminEvents } from "@/features/events/admin/api";
import { AdminEvents } from "@/features/events/admin/components/admin-events";
import { ADMIN_PAGE_SIZE, parseAdminEventsQuery } from "@/features/events/admin/query";

export const generateMetadata = adminMetadata("Admin.events");

export default adminRoute<PageProps<"/[locale]/admin/evenements">>(
  "events:read",
  async ({ user, props }) => {
    const query = parseAdminEventsQuery(await props.searchParams);
    const events = await listAdminEvents(query);
    if (query.page > Math.max(Math.ceil(events.total / ADMIN_PAGE_SIZE), 1)) notFound();
    return <AdminEvents user={user} query={query} events={events} />;
  },
);

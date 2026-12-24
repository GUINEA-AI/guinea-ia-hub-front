import { notFound } from "next/navigation";
import { adminMetadata, adminRoute } from "@/core/admin/admin-route";
import { ADMIN_PAGE_SIZE } from "@/core/admin/content/status";
import { listMembershipRequests } from "@/features/membership/admin/api";
import { AdminMemberships } from "@/features/membership/admin/components/admin-memberships";
import { parseAdminMembershipQuery } from "@/features/membership/admin/query";

export const generateMetadata = adminMetadata("Admin.membership");

export default adminRoute<PageProps<"/[locale]/admin/adhesions">>(
  "membership:read",
  async ({ user, props }) => {
    const query = parseAdminMembershipQuery(await props.searchParams);
    const requests = await listMembershipRequests(query);
    if (query.page > Math.max(Math.ceil(requests.total / ADMIN_PAGE_SIZE), 1)) notFound();
    return <AdminMemberships user={user} query={query} requests={requests} />;
  },
);

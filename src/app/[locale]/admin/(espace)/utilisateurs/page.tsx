import { notFound } from "next/navigation";
import { adminMetadata, adminRoute } from "@/core/admin/admin-route";
import { ADMIN_PAGE_SIZE, pageQuerySchema } from "@/core/admin/content/status";
import { listUsers } from "@/features/users/api";
import { AdminUsers } from "@/features/users/components/admin-users";

export const generateMetadata = adminMetadata("Admin.users");

export default adminRoute<PageProps<"/[locale]/admin/utilisateurs">>(
  "users:manage",
  async ({ props }) => {
    const page = pageQuerySchema.parse((await props.searchParams).page);
    const users = await listUsers(page);
    if (page > Math.max(Math.ceil(users.total / ADMIN_PAGE_SIZE), 1)) notFound();
    return <AdminUsers users={users} page={page} />;
  },
);

import { adminMetadata, adminRoute } from "@/core/admin/admin-route";
import { listRoles } from "@/features/roles/api";
import { AdminRoles } from "@/features/roles/components/admin-roles";

export const generateMetadata = adminMetadata("Admin.roles");

export default adminRoute("users:manage", async () => <AdminRoles roles={await listRoles()} />);

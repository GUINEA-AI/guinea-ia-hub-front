import { adminMetadata, adminRoute } from "@/core/admin/admin-route";
import { listPermissions } from "@/features/roles/api";
import { RoleEditor } from "@/features/roles/components/role-editor";

export const generateMetadata = adminMetadata("Admin.roles", "newTitle");

export default adminRoute("users:manage", async () => (
  <RoleEditor catalogue={await listPermissions()} />
));

import { adminMetadata, adminRoute } from "@/core/admin/admin-route";
import { listRoles } from "@/features/roles/api";
import { NewUserPage } from "@/features/users/components/user-forms";

export const generateMetadata = adminMetadata("Admin.users", "newTitle");

export default adminRoute("users:manage", async () => {
  const roles = await listRoles();
  return <NewUserPage roles={roles.map((role) => role.name)} />;
});

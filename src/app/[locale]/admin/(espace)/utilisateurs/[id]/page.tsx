import { notFound } from "next/navigation";
import { adminMetadata, adminRoute } from "@/core/admin/admin-route";
import { listRoles } from "@/features/roles/api";
import { findUser } from "@/features/users/api";
import { UserPage } from "@/features/users/components/user-forms";

export const generateMetadata = adminMetadata("Admin.users");

export default adminRoute<PageProps<"/[locale]/admin/utilisateurs/[id]">>(
  "users:manage",
  async ({ props }) => {
    const [user, roles] = await Promise.all([findUser((await props.params).id), listRoles()]);
    if (!user) notFound();
    return <UserPage user={user} roles={roles.map((role) => role.name)} />;
  },
);

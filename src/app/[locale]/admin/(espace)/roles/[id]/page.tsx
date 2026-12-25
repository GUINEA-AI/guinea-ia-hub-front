import { notFound } from "next/navigation";
import { adminMetadata, adminRoute } from "@/core/admin/admin-route";
import { getRole, listPermissions } from "@/features/roles/api";
import { RoleEditor } from "@/features/roles/components/role-editor";

export const generateMetadata = adminMetadata("Admin.roles");

export default adminRoute<PageProps<"/[locale]/admin/roles/[id]">>(
  "users:manage",
  async ({ props }) => {
    const id = Number((await props.params).id);
    if (!Number.isInteger(id)) notFound();
    const [role, catalogue] = await Promise.all([getRole(id), listPermissions()]);
    if (!role) notFound();
    return <RoleEditor role={role} catalogue={catalogue} />;
  },
);

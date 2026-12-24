import { notFound } from "next/navigation";
import { adminMetadata, adminRoute } from "@/core/admin/admin-route";
import { can } from "@/core/auth/user";
import { getMembershipRequest } from "@/features/membership/admin/api";
import { MembershipDetail } from "@/features/membership/admin/components/membership-detail";

export const generateMetadata = adminMetadata("Admin.membership");

export default adminRoute<PageProps<"/[locale]/admin/adhesions/[id]">>(
  "membership:read",
  async ({ user, props }) => {
    const request = await getMembershipRequest((await props.params).id);
    if (!request) notFound();
    return <MembershipDetail request={request} canManage={can(user, "membership:manage")} />;
  },
);

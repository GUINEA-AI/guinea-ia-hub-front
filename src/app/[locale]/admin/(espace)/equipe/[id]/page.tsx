import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { adminRoutes } from "@/config/navigation";
import { AdminPageHeader } from "@/core/admin/admin-page";
import { adminMetadata, adminRoute } from "@/core/admin/admin-route";
import { can } from "@/core/auth/user";
import { getTeamMember } from "@/features/about/admin/api";
import { TeamMemberForm } from "@/features/about/admin/components/team-member-form";

export const generateMetadata = adminMetadata("Admin.site.team");

export default adminRoute<PageProps<"/[locale]/admin/equipe/[id]">>(
  "site:manage",
  async ({ user, props }) => {
    const member = await getTeamMember((await props.params).id);
    if (!member) notFound();
    const t = await getTranslations("Admin.site.team");
    return (
      <>
        <AdminPageHeader
          title={member.fullName}
          back={{ href: adminRoutes.team, label: t("back") }}
        />
        <TeamMemberForm member={member} canUpload={can(user, "media:upload")} />
      </>
    );
  },
);

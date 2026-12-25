import { getTranslations } from "next-intl/server";
import { adminRoutes } from "@/config/navigation";
import { AdminPageHeader } from "@/core/admin/admin-page";
import { adminMetadata, adminRoute } from "@/core/admin/admin-route";
import { can } from "@/core/auth/user";
import { listTeam } from "@/features/about/admin/api";
import { TeamMemberForm } from "@/features/about/admin/components/team-member-form";

export const generateMetadata = adminMetadata("Admin.site.team", "newTitle");

export default adminRoute("site:manage", async ({ user }) => {
  const t = await getTranslations("Admin.site.team");
  const team = await listTeam();
  // Nouveau membre à la fin de la liste.
  const nextPosition = team.length === 0 ? 0 : Math.max(...team.map((m) => m.position)) + 1;
  return (
    <>
      <AdminPageHeader title={t("newTitle")} back={{ href: adminRoutes.team, label: t("back") }} />
      <TeamMemberForm nextPosition={nextPosition} canUpload={can(user, "media:upload")} />
    </>
  );
});

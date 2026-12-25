import { PlusIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ButtonLink } from "@/components/common/button-link";
import { adminRoutes } from "@/config/navigation";
import { AdminPageHeader } from "@/core/admin/admin-page";
import { adminMetadata, adminRoute } from "@/core/admin/admin-route";
import { listTeam } from "@/features/about/admin/api";
import { TeamList } from "@/features/about/admin/components/team-list";

export const generateMetadata = adminMetadata("Admin.site.team");

export default adminRoute("site:manage", async () => {
  const t = await getTranslations("Admin.site.team");
  return (
    <>
      <AdminPageHeader
        title={t("title")}
        description={t("description")}
        action={
          <ButtonLink href={adminRoutes.newTeamMember}>
            <PlusIcon aria-hidden className="size-4" />
            {t("new")}
          </ButtonLink>
        }
      />
      <TeamList members={await listTeam()} />
    </>
  );
});

import { getTranslations } from "next-intl/server";
import { AdminPageHeader } from "@/core/admin/admin-page";
import { adminMetadata, adminRoute } from "@/core/admin/admin-route";
import { getSettings } from "@/features/about/admin/api";
import { SettingsForm } from "@/features/about/admin/components/settings-form";

export const generateMetadata = adminMetadata("Admin.site.settings");

export default adminRoute("site:manage", async () => {
  const t = await getTranslations("Admin.site.settings");
  return (
    <>
      <AdminPageHeader title={t("title")} description={t("description")} />
      <SettingsForm settings={await getSettings()} />
    </>
  );
});

import { getTranslations } from "next-intl/server";
import { AdminPageHeader } from "@/core/admin/admin-page";
import { adminMetadata, adminRoute } from "@/core/admin/admin-route";
import { getAboutSections } from "@/features/about/admin/api";
import { AboutSectionsEditor } from "@/features/about/admin/components/about-sections-editor";

export const generateMetadata = adminMetadata("Admin.site.about");

export default adminRoute("site:manage", async () => {
  const t = await getTranslations("Admin.site.about");
  return (
    <>
      <AdminPageHeader title={t("title")} description={t("description")} />
      <AboutSectionsEditor sections={await getAboutSections()} />
    </>
  );
});

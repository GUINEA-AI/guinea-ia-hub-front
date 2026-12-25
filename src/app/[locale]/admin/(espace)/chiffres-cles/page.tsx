import { getTranslations } from "next-intl/server";
import { AdminPageHeader } from "@/core/admin/admin-page";
import { adminMetadata, adminRoute } from "@/core/admin/admin-route";
import { listKeyFigures } from "@/features/about/admin/api";
import { KeyFiguresEditor } from "@/features/about/admin/components/key-figures-editor";

export const generateMetadata = adminMetadata("Admin.site.keyFigures");

export default adminRoute("site:manage", async () => {
  const t = await getTranslations("Admin.site.keyFigures");
  return (
    <>
      <AdminPageHeader title={t("title")} description={t("description")} />
      <KeyFiguresEditor figures={await listKeyFigures()} />
    </>
  );
});

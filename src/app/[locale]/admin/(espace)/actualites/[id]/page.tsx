import { notFound } from "next/navigation";
import { adminMetadata, adminRoute } from "@/core/admin/admin-route";
import { can } from "@/core/auth/user";
import { getNewsCategories } from "@/features/news/api";
import { getAdminArticle } from "@/features/news/admin/api";
import { ArticleEditor } from "@/features/news/admin/components/article-editor";

// Le titre de l'onglet reste générique : le lire demanderait un second appel authentifié.
export const generateMetadata = adminMetadata("Admin.news");

export default adminRoute<PageProps<"/[locale]/admin/actualites/[id]">>(
  "news:read",
  async ({ user, props }) => {
    const [article, categories] = await Promise.all([
      getAdminArticle((await props.params).id),
      getNewsCategories(),
    ]);
    if (!article) notFound();
    return (
      <ArticleEditor
        article={article}
        categories={categories}
        canWrite={can(user, "news:write")}
        canPublish={can(user, "news:publish")}
        canUpload={can(user, "media:upload")}
      />
    );
  },
);

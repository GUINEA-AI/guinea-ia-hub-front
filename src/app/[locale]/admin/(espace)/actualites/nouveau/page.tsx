import { adminMetadata, adminRoute } from "@/core/admin/admin-route";
import { can } from "@/core/auth/user";
import { getNewsCategories } from "@/features/news/api";
import { ArticleEditor } from "@/features/news/admin/components/article-editor";

export const generateMetadata = adminMetadata("Admin.news.editor", "newTitle");

export default adminRoute("news:write", async ({ user }) => (
  <ArticleEditor
    categories={await getNewsCategories()}
    canWrite
    canPublish={can(user, "news:publish")}
    canUpload={can(user, "media:upload")}
  />
));

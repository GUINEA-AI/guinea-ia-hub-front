import { notFound } from "next/navigation";
import { adminMetadata, adminRoute } from "@/core/admin/admin-route";
import { ADMIN_PAGE_SIZE } from "@/core/admin/content/status";
import { getNewsCategories } from "@/features/news/api";
import { listAdminNews } from "@/features/news/admin/api";
import { AdminNews } from "@/features/news/admin/components/admin-news";
import { parseAdminNewsQuery } from "@/features/news/admin/query";

export const generateMetadata = adminMetadata("Admin.news");

export default adminRoute<PageProps<"/[locale]/admin/actualites">>(
  "news:read",
  async ({ user, props }) => {
    const query = parseAdminNewsQuery(await props.searchParams);
    const [news, categories] = await Promise.all([listAdminNews(query), getNewsCategories()]);
    if (query.page > Math.max(Math.ceil(news.total / ADMIN_PAGE_SIZE), 1)) notFound();
    return <AdminNews user={user} query={query} news={news} categories={categories} />;
  },
);

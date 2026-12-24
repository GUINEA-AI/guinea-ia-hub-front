import { notFound } from "next/navigation";
import { adminMetadata, adminRoute } from "@/core/admin/admin-route";
import { ADMIN_PAGE_SIZE } from "@/core/admin/content/status";
import { listContactMessages } from "@/features/contact/admin/api";
import { AdminMessages } from "@/features/contact/admin/components/admin-messages";
import { parseAdminMessagesQuery } from "@/features/contact/admin/query";

export const generateMetadata = adminMetadata("Admin.messages");

export default adminRoute<PageProps<"/[locale]/admin/messages">>(
  "contact:read",
  async ({ props }) => {
    const query = parseAdminMessagesQuery(await props.searchParams);
    const messages = await listContactMessages(query);
    if (query.page > Math.max(Math.ceil(messages.total / ADMIN_PAGE_SIZE), 1)) notFound();
    return <AdminMessages query={query} messages={messages} />;
  },
);

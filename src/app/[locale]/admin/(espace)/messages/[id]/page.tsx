import { notFound } from "next/navigation";
import { adminMetadata, adminRoute } from "@/core/admin/admin-route";
import { can } from "@/core/auth/user";
import { getContactMessage } from "@/features/contact/admin/api";
import { MessageDetail } from "@/features/contact/admin/components/message-detail";

export const generateMetadata = adminMetadata("Admin.messages");

export default adminRoute<PageProps<"/[locale]/admin/messages/[id]">>(
  "contact:read",
  async ({ user, props }) => {
    const message = await getContactMessage((await props.params).id);
    if (!message) notFound();
    return <MessageDetail message={message} canManage={can(user, "contact:manage")} />;
  },
);

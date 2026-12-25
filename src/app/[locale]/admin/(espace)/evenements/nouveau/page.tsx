import { adminMetadata, adminRoute } from "@/core/admin/admin-route";
import { can } from "@/core/auth/user";
import { EventEditor } from "@/features/events/admin/components/event-editor";

export const generateMetadata = adminMetadata("Admin.events.editor", "newTitle");

export default adminRoute("events:write", async ({ user }) => (
  <EventEditor
    canWrite
    canPublish={can(user, "events:publish")}
    canUpload={can(user, "media:upload")}
  />
));

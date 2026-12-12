import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AsyncSection } from "@/components/common/async-section";
import { AdminForbidden } from "@/components/layout/admin-forbidden";
import { AdminSkeleton } from "@/components/layout/admin-shell";
import { requirePermission } from "@/core/auth/dal";
import { can } from "@/core/auth/user";
import { EventEditor } from "@/features/events/admin/components/event-editor";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin.events.editor");
  return { title: t("newTitle") };
}

async function NewEventContent() {
  const user = await requirePermission("events:write");
  if (!user) return <AdminForbidden />;
  return (
    <EventEditor
      canWrite
      canPublish={can(user, "events:publish")}
      canUpload={can(user, "media:upload")}
    />
  );
}

// La session est lue à la requête : derrière Suspense, pour une navigation instantanée.
export default function NewEventPage() {
  return (
    <AsyncSection fallback={<AdminSkeleton />}>
      <NewEventContent />
    </AsyncSection>
  );
}

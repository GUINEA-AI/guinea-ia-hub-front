import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AsyncSection } from "@/components/common/async-section";
import { AdminForbidden } from "@/components/layout/admin-forbidden";
import { AdminSkeleton } from "@/components/layout/admin-shell";
import { requirePermission } from "@/core/auth/dal";
import { can } from "@/core/auth/user";
import { getAdminEvent } from "@/features/events/admin/api";
import { EventEditor } from "@/features/events/admin/components/event-editor";

type Params = PageProps<"/[locale]/admin/evenements/[id]">["params"];

// Le titre de l'onglet reste générique : le lire demanderait un second appel authentifié.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin.events");
  return { title: t("title") };
}

async function EventContent({ params }: Readonly<{ params: Params }>) {
  const user = await requirePermission("events:read");
  if (!user) return <AdminForbidden />;

  const event = await getAdminEvent((await params).id);
  if (!event) notFound();

  return (
    <EventEditor
      event={event}
      canWrite={can(user, "events:write")}
      canPublish={can(user, "events:publish")}
      canUpload={can(user, "media:upload")}
    />
  );
}

// La session, l'URL et l'API sont lues à la requête : derrière Suspense (navigation instantanée).
export default function AdminEventPage({ params }: PageProps<"/[locale]/admin/evenements/[id]">) {
  return (
    <AsyncSection fallback={<AdminSkeleton />}>
      <EventContent params={params} />
    </AsyncSection>
  );
}

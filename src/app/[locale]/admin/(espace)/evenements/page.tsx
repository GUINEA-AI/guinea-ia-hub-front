import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AsyncSection } from "@/components/common/async-section";
import { AdminForbidden } from "@/components/layout/admin-forbidden";
import { AdminSkeleton } from "@/components/layout/admin-shell";
import { requirePermission } from "@/core/auth/dal";
import { listAdminEvents } from "@/features/events/admin/api";
import { AdminEvents } from "@/features/events/admin/components/admin-events";
import { ADMIN_PAGE_SIZE, parseAdminEventsQuery } from "@/features/events/admin/query";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin.events");
  return { title: t("title") };
}

type SearchParams = PageProps<"/[locale]/admin/evenements">["searchParams"];

async function EventsContent({ searchParams }: Readonly<{ searchParams: SearchParams }>) {
  const user = await requirePermission("events:read");
  if (!user) return <AdminForbidden />;

  const query = parseAdminEventsQuery(await searchParams);
  const events = await listAdminEvents(query);
  if (query.page > Math.max(Math.ceil(events.total / ADMIN_PAGE_SIZE), 1)) notFound();

  return <AdminEvents user={user} query={query} events={events} />;
}

// La session, l'URL et l'API sont lues à la requête : derrière Suspense, pour que la navigation
// affiche tout de suite le squelette (navigation instantanée de Cache Components).
export default function AdminEventsPage({ searchParams }: PageProps<"/[locale]/admin/evenements">) {
  return (
    <AsyncSection fallback={<AdminSkeleton />}>
      <EventsContent searchParams={searchParams} />
    </AsyncSection>
  );
}

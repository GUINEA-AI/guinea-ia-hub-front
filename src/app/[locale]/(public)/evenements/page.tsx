import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ListPage } from "@/components/layout/list-page";
import { EventsBrowser, EventsBrowserSkeleton } from "@/features/events/components/events-browser";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Events");
  return pageMetadata({ title: t("title"), description: t("description"), href: "/evenements" });
}

export default function EventsPage({ searchParams }: PageProps<"/[locale]/evenements">) {
  const t = useTranslations("Events");

  return (
    <ListPage
      title={t("title")}
      description={t("description")}
      fallback={<EventsBrowserSkeleton />}
    >
      <EventsBrowser searchParams={searchParams} />
    </ListPage>
  );
}

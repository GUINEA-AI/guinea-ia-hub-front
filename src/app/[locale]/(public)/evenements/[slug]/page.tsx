import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ComingSoon } from "@/components/layout/coming-soon";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { getEventBySlug } from "@/features/events/api";
import { pageMetadata } from "@/lib/metadata";

type Props = PageProps<"/[locale]/evenements/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) return {};
  return pageMetadata({
    title: event.title,
    description: event.summary,
    href: `/evenements/${slug}`,
  });
}

// Le slug vient de l'URL : sa lecture et le chargement restent dans un Suspense pour que
// la navigation vers la fiche s'affiche tout de suite (validation « instant » de Next).
async function EventDetails({ params }: Pick<Props, "params">) {
  const event = await getEventBySlug((await params).slug);
  if (!event) notFound();

  return (
    <ComingSoon
      section="events"
      item={{ title: event.title, eyebrow: event.category, description: event.summary }}
    />
  );
}

// Provisoire : la fiche complète arrive en S3. Les liens de l'accueil n'aboutissent pas à une 404.
export default function EventPage({ params }: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EventDetails params={params} />
    </Suspense>
  );
}

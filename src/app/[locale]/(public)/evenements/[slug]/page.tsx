import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AsyncSection } from "@/components/common/async-section";
import { getEventBySlug } from "@/features/events/api";
import { EventDetailsSkeleton, EventDetailsView } from "@/features/events/components/event-details";
import { RelatedEvents } from "@/features/events/components/related-events";
import { pageMetadata } from "@/lib/metadata";

type Props = PageProps<"/[locale]/evenements/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) return {};
  return pageMetadata({
    title: event.metaTitle ?? event.title,
    description: event.metaDescription ?? event.summary ?? undefined,
    image: event.coverImageUrl,
    href: `/evenements/${slug}`,
  });
}

// Le slug vient de l'URL : sa lecture et le chargement restent dans un Suspense pour que
// la navigation vers la fiche s'affiche tout de suite (validation « instant » de Next).
async function EventContent({ params }: Pick<Props, "params">) {
  const event = await getEventBySlug((await params).slug);
  if (!event) notFound();

  return (
    <>
      <EventDetailsView event={event} />
      <AsyncSection fallback={null} onError="hidden">
        <RelatedEvents slug={event.slug} />
      </AsyncSection>
    </>
  );
}

export default function EventPage({ params }: Props) {
  return (
    <AsyncSection fallback={<EventDetailsSkeleton />}>
      <EventContent params={params} />
    </AsyncSection>
  );
}

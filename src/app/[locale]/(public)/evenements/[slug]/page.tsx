import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/layout/coming-soon";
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

// Provisoire : la fiche complète arrive en S3. Les liens de l'accueil n'aboutissent pas à une 404.
export default async function EventPage({ params }: Props) {
  const event = await getEventBySlug((await params).slug);
  if (!event) notFound();

  return (
    <ComingSoon
      section="events"
      item={{ title: event.title, eyebrow: event.category, description: event.summary }}
    />
  );
}

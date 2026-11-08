import { HourglassIcon } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/common/container";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { pageMetadata } from "@/lib/metadata";

// Rubriques livrées plus tard : événements (S3), actualités (S5), adhésion et contact (S6).
const SECTIONS = {
  events: "/evenements",
  news: "/actualites",
  join: "/rejoindre",
  contact: "/contact",
} as const;

export type ComingSoonSection = keyof typeof SECTIONS;

type ComingSoonProps = {
  section: ComingSoonSection;
  /** Une fiche de la rubrique (événement, article) : son titre remplace celui de la rubrique. */
  item?: { title: string; eyebrow?: string; description?: string };
};

/** Page provisoire, pour que la navigation ne mène jamais à une 404 avant la semaine prévue. */
export function ComingSoon({ section, item }: Readonly<ComingSoonProps>) {
  const t = useTranslations("ComingSoon");
  const sectionTitle = t(`sections.${section}.title`);
  const href = SECTIONS[section];

  return (
    <>
      {item ? (
        <PageHeader
          title={item.title}
          eyebrow={item.eyebrow}
          description={item.description}
          breadcrumbs={[{ label: sectionTitle, href }, { label: item.title }]}
        />
      ) : (
        <PageHeader
          title={sectionTitle}
          description={t(`sections.${section}.description`)}
          breadcrumbs={[{ label: sectionTitle }]}
        />
      )}
      <Container className="py-16">
        <EmptyState
          icon={HourglassIcon}
          title={t("title")}
          description={t(item ? "itemDescription" : "description")}
          action={item && { href, label: t("backToSection", { section: sectionTitle }) }}
        />
      </Container>
    </>
  );
}

export async function comingSoonMetadata(section: ComingSoonSection): Promise<Metadata> {
  const t = await getTranslations("ComingSoon.sections");
  return pageMetadata({
    title: t(`${section}.title`),
    description: t(`${section}.description`),
    href: SECTIONS[section],
  });
}

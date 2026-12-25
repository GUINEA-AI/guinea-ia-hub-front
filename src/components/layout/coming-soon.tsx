import { HourglassIcon } from "lucide-react";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/common/container";
import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { pageMetadata } from "@/lib/metadata";

// Rubriques livrées plus tard : adhésion et contact (S6).
const SECTIONS = {
  join: "/rejoindre",
  contact: "/contact",
} as const;

export type ComingSoonSection = keyof typeof SECTIONS;

type ComingSoonProps = { section: ComingSoonSection };

/** Page provisoire, pour que la navigation ne mène jamais à une 404 avant la semaine prévue. */
export function ComingSoon({ section }: Readonly<ComingSoonProps>) {
  const t = useTranslations("ComingSoon");
  const sectionTitle = t(`sections.${section}.title`);

  return (
    <>
      <PageHeader
        title={sectionTitle}
        description={t(`sections.${section}.description`)}
        breadcrumbs={[{ label: sectionTitle }]}
      />
      <Container className="py-16">
        <EmptyState icon={HourglassIcon} title={t("title")} description={t("description")} />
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

import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/common/container";
import { CtaBand } from "@/components/common/cta-band";
import { PageHeader } from "@/components/common/page-header";
import { Section } from "@/components/common/section";
import { GoalsActivities } from "@/features/about/components/goals-activities";
import { TeamGrid } from "@/features/about/components/team-grid";
import { Values } from "@/features/about/components/values";
import { VisionMission } from "@/features/about/components/vision-mission";
import { mockTeam } from "@/features/about/mock";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("About.metadata");
  return pageMetadata({ title: t("title"), description: t("description"), href: "/a-propos" });
}

export default function AboutPage() {
  const t = useTranslations("About");

  return (
    <>
      <PageHeader
        eyebrow={t("header.eyebrow")}
        title={t("header.title")}
        description={t("header.description")}
        breadcrumbs={[{ label: t("metadata.title") }]}
      />
      <Container className="flex flex-col gap-12 py-16">
        <VisionMission />
        <Section bare eyebrow={t("values.eyebrow")} title={t("values.title")}>
          <Values />
        </Section>
        <GoalsActivities />
        <Section
          bare
          eyebrow={t("team.eyebrow")}
          title={t("team.title")}
          description={t("team.description")}
        >
          <TeamGrid members={mockTeam} />
        </Section>
        <CtaBand
          title={t("cta.title")}
          description={t("cta.description")}
          actions={[
            { href: "/contact", label: t("cta.contact") },
            { href: "/rejoindre", label: t("cta.join") },
          ]}
        />
      </Container>
    </>
  );
}

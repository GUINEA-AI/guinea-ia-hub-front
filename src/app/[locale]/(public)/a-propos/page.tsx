import { contactHref } from "@/features/contact/components/contact-page";
import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { AsyncSection } from "@/components/common/async-section";
import { Container } from "@/components/common/container";
import { CtaBand } from "@/components/common/cta-band";
import { PageHeader } from "@/components/common/page-header";
import { Section } from "@/components/common/section";
import { Skeleton } from "@/components/ui/skeleton";
import { getAboutPage } from "@/features/about/api";
import { AboutSections } from "@/features/about/components/about-sections";
import { TeamGrid } from "@/features/about/components/team-grid";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("About.metadata");
  return pageMetadata({ title: t("title"), description: t("description"), href: "/a-propos" });
}

async function AboutContent() {
  const t = await getTranslations("About");
  const { sections, team } = await getAboutPage();

  return (
    <>
      <AboutSections sections={sections} />
      {team.length > 0 && (
        <Section bare title={t("team.title")}>
          <TeamGrid members={team} />
        </Section>
      )}
    </>
  );
}

function AboutSkeleton() {
  return (
    <div aria-hidden className="grid gap-10 md:grid-cols-2">
      <Skeleton className="h-32 md:col-span-2" />
      <Skeleton className="h-40" />
      <Skeleton className="h-40" />
    </div>
  );
}

export default function AboutPage() {
  const t = useTranslations("About");

  return (
    <>
      <PageHeader
        title={t("metadata.title")}
        description={t("metadata.description")}
        breadcrumbs={[{ label: t("metadata.title") }]}
      />
      <Container className="flex flex-col gap-14 py-16">
        <AsyncSection fallback={<AboutSkeleton />}>
          <AboutContent />
        </AsyncSection>
        <CtaBand
          title={t("cta.title")}
          description={t("cta.description")}
          actions={[
            { href: contactHref("partnership"), label: t("cta.contact") },
            { href: "/rejoindre", label: t("cta.join") },
          ]}
        />
      </Container>
    </>
  );
}

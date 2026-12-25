import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { AsyncSection } from "@/components/common/async-section";
import { Container } from "@/components/common/container";
import { PageHeader } from "@/components/common/page-header";
import {
  JoinBenefits,
  JoinFormLoader,
  JoinFormSkeleton,
} from "@/features/membership/components/join-page";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Join");
  return pageMetadata({ title: t("title"), description: t("description"), href: "/rejoindre" });
}

export default function JoinPage() {
  const t = useTranslations("Join");

  return (
    <>
      <PageHeader
        title={t("title")}
        description={t("description")}
        breadcrumbs={[{ label: t("title") }]}
      />
      <Container className="grid items-start gap-10 py-16 lg:grid-cols-[minmax(0,1fr)_340px]">
        <JoinBenefits />
        <div className="lg:col-start-1 lg:row-start-1">
          <AsyncSection fallback={<JoinFormSkeleton />}>
            <JoinFormLoader />
          </AsyncSection>
        </div>
      </Container>
    </>
  );
}

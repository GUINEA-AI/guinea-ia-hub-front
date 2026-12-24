import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { AsyncSection } from "@/components/common/async-section";
import { FormPage } from "@/components/layout/form-page";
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
    <FormPage title={t("title")} description={t("description")} aside={<JoinBenefits />}>
      <AsyncSection fallback={<JoinFormSkeleton />}>
        <JoinFormLoader />
      </AsyncSection>
    </FormPage>
  );
}

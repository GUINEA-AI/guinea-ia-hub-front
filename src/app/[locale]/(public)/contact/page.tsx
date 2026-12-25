import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { AsyncSection } from "@/components/common/async-section";
import { FormPage } from "@/components/layout/form-page";
import {
  ContactDetailsLoader,
  ContactForms,
  ContactFormsSkeleton,
} from "@/features/contact/components/contact-page";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Contact");
  return pageMetadata({ title: t("title"), description: t("description"), href: "/contact" });
}

export default function ContactPage({ searchParams }: PageProps<"/[locale]/contact">) {
  const t = useTranslations("Contact");

  return (
    <FormPage
      title={t("title")}
      description={t("description")}
      aside={
        <AsyncSection fallback={null} onError="hidden">
          <ContactDetailsLoader />
        </AsyncSection>
      }
    >
      <AsyncSection fallback={<ContactFormsSkeleton />}>
        <ContactForms searchParams={searchParams} />
      </AsyncSection>
    </FormPage>
  );
}

"use client";

import { ExternalLinkIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { isBlankHtml } from "@/components/common/rich-text";
import { ADMIN_LINK, AdminFeedback } from "@/core/admin/admin-page";
import { AdminForm } from "@/core/admin/form/admin-form";
import { TextInput } from "@/core/form/fields";
import { RichTextField } from "@/core/admin/form/rich-text-field";
import type { ActionState } from "@/core/auth/admin-action";
import { Link } from "@/i18n/navigation";
import type { AboutSection } from "../../schema";
import { updateAboutSectionAction } from "../actions";
import { aboutSectionInputSchema, type AboutSectionFormValues } from "../schema";

/** Une section : son titre et son texte, enregistrés ensemble. */
function SectionForm({ section }: Readonly<{ section: AboutSection }>) {
  const t = useTranslations("Admin.site.about");
  const locale = useLocale();
  const [feedback, setFeedback] = useState<ActionState>({});
  const headingId = `section-${section.key}`;

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-4 border-t pt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={headingId} className="text-lg font-bold">
          {section.title}
        </h2>
        {isBlankHtml(section.content) && (
          <p className="text-muted-foreground text-sm">{t("empty")}</p>
        )}
      </div>
      <AdminFeedback state={feedback} />
      <AdminForm<AboutSectionFormValues>
        compact
        schema={aboutSectionInputSchema}
        defaultValues={{ key: section.key, title: section.title, content: section.content }}
        errorsNamespace="Admin.site.errors"
        onResult={setFeedback}
        onSubmit={({ values }) => updateAboutSectionAction(locale, { values })}
      >
        <TextInput name="title" id={`${section.key}-title`} label={t("sectionTitle")} required />
        <RichTextField name="content" id={`${section.key}-content`} label={t("content")} />
      </AdminForm>
    </section>
  );
}

/** Les six sections de la page À propos, chacune avec son formulaire. */
export function AboutSectionsEditor({ sections }: Readonly<{ sections: readonly AboutSection[] }>) {
  const t = useTranslations("Admin.site.about");

  return (
    <div className="flex max-w-[820px] flex-col gap-10">
      <Link href="/a-propos" target="_blank" rel="noopener" className={ADMIN_LINK}>
        <ExternalLinkIcon aria-hidden className="size-4" />
        {t("viewPublic")}
      </Link>
      {sections.map((section) => (
        <SectionForm key={section.key} section={section} />
      ))}
    </div>
  );
}

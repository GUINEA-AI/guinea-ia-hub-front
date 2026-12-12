"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { AdminFeedback } from "@/core/admin/admin-page";
import { AdminForm } from "@/core/admin/form/admin-form";
import { FormBlock, TextArea, TextInput, TWO_COLUMNS } from "@/core/admin/form/fields";
import type { ActionState } from "@/core/auth/admin-action";
import type { SiteSettings } from "@/core/site/schema";
import { updateSettingsAction } from "../actions";
import {
  SOCIAL_NETWORKS,
  settingsInputSchema,
  toSettingsFormValues,
  type SettingsFormValues,
} from "../schema";

/** Paramètres du site : présentation, coordonnées et réseaux du pied de page. */
export function SettingsForm({ settings }: Readonly<{ settings: SiteSettings }>) {
  const t = useTranslations("Admin.site.settings");
  const locale = useLocale();
  const [feedback, setFeedback] = useState<ActionState>({});

  return (
    <div className="flex max-w-[820px] flex-col gap-6">
      <AdminFeedback state={feedback} />
      <AdminForm<SettingsFormValues>
        schema={settingsInputSchema}
        defaultValues={toSettingsFormValues(settings)}
        errorsNamespace="Admin.site.errors"
        onResult={setFeedback}
        onSubmit={({ values }) => updateSettingsAction(locale, { values })}
      >
        <FormBlock legend={t("sections.identity")}>
          <TextInput name="slogan" label={t("slogan")} max={160} required />
          <TextArea
            name="shortPresentation"
            label={t("shortPresentation")}
            help={t("shortPresentationHelp")}
            max={600}
          />
        </FormBlock>
        <FormBlock legend={t("sections.contact")}>
          <div className={TWO_COLUMNS}>
            <TextInput name="contactEmail" type="email" label={t("contactEmail")} required />
            <TextInput
              name="contactPhone"
              type="tel"
              label={t("contactPhone")}
              help={t("contactPhoneHelp")}
            />
          </div>
          <TextInput name="address" label={t("address")} />
        </FormBlock>
        <FormBlock legend={t("sections.social")}>
          <p className="text-muted-foreground -mt-2 text-sm">{t("socialHelp")}</p>
          <div className={TWO_COLUMNS}>
            {SOCIAL_NETWORKS.map((network) => (
              <TextInput
                key={network}
                name={`socialLinks.${network}`}
                type="url"
                label={t(`networks.${network}`)}
                placeholder="https://"
              />
            ))}
          </div>
        </FormBlock>
      </AdminForm>
    </div>
  );
}

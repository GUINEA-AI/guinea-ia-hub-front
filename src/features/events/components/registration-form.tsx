"use client";

import { useLocale, useTranslations } from "next-intl";
import { CheckboxField, EmailAndPhoneFields, TextInput } from "@/core/form/fields";
import { PublicForm } from "@/core/form/public-form";
import { registerToEventAction } from "../registration/actions";
import {
  registrationDefaults,
  registrationInputSchema,
  type RegistrationFormValues,
} from "../registration/schema";

/** Ancre de la section d'inscription, visée par le bouton « S'inscrire » du panneau. */
export const REGISTRATION_ANCHOR = "inscription";

/** Inscription à un événement, sous sa présentation. */
export function RegistrationForm({ slug, title }: Readonly<{ slug: string; title: string }>) {
  const t = useTranslations("Events.registration");
  const locale = useLocale();

  return (
    <section id={REGISTRATION_ANCHOR} aria-labelledby="inscription-titre" className="scroll-mt-24">
      <h2 id="inscription-titre" className="mb-1 text-xl font-bold">
        {t("formTitle")}
      </h2>
      <p className="text-muted-foreground mb-5">{t("formDescription", { title })}</p>
      <PublicForm<RegistrationFormValues>
        schema={registrationInputSchema}
        defaultValues={registrationDefaults}
        action={(values) => registerToEventAction(locale, slug, values)}
        errorsNamespace="Events.registration.errors"
        submitLabel={t("submit")}
      >
        <TextInput name="fullName" label={t("fullName")} required />
        <EmailAndPhoneFields />
        <CheckboxField name="consent" label={t("consent")} help={t("consentHelp")} />
      </PublicForm>
    </section>
  );
}

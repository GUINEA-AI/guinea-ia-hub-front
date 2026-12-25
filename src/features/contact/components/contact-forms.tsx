"use client";

import { useLocale, useTranslations } from "next-intl";
import { ChoiceField, labelOptions } from "@/core/form/choice-field";
import { EmailAndPhoneFields, TextArea, TextInput, TWO_COLUMNS } from "@/core/form/fields";
import { PublicForm } from "@/core/form/public-form";
import type { Choices } from "@/core/meta/choices";
import { submitContactAction, submitPartnershipAction } from "../actions";
import {
  contactDefaults,
  contactInputSchema,
  MAX_MESSAGE,
  partnershipDefaults,
  partnershipInputSchema,
  type ContactFormValues,
  type PartnershipFormValues,
} from "../schema";

type FormProps = { choices: Choices };

/** Le message, commun aux deux formulaires. */
function MessageField({ help }: Readonly<{ help: string }>) {
  const t = useTranslations("Contact.form");
  return (
    <TextArea name="message" label={t("message")} help={help} max={MAX_MESSAGE} rows={6} required />
  );
}

/** Formulaire « Une question ». */
export function ContactForm({ choices }: Readonly<FormProps>) {
  const t = useTranslations("Contact.form");
  const tForms = useTranslations("Forms");
  const locale = useLocale();

  return (
    <PublicForm<ContactFormValues>
      schema={contactInputSchema}
      defaultValues={contactDefaults}
      action={(values) => submitContactAction(locale, values)}
      errorsNamespace="Contact.errors"
    >
      <div className={TWO_COLUMNS}>
        <TextInput name="fullName" label={t("fullName")} required />
        <TextInput name="email" type="email" label={tForms("email")} required />
      </div>
      <ChoiceField
        name="subject"
        label={t("subject")}
        placeholder={t("choose")}
        options={labelOptions(choices.contactSubjects)}
      />
      <MessageField help={t("messageHelp")} />
    </PublicForm>
  );
}

/** Formulaire « Un partenariat ». */
export function PartnershipForm({ choices }: Readonly<FormProps>) {
  const t = useTranslations("Contact.form");
  const locale = useLocale();

  return (
    <PublicForm<PartnershipFormValues>
      schema={partnershipInputSchema}
      defaultValues={partnershipDefaults}
      action={(values) => submitPartnershipAction(locale, values)}
      errorsNamespace="Contact.errors"
      submitLabel={t("submitPartnership")}
    >
      <TextInput name="organization" label={t("organization")} required />
      <div className={TWO_COLUMNS}>
        <TextInput name="fullName" label={t("fullName")} required />
        <TextInput name="jobTitle" label={t("jobTitle")} required />
      </div>
      <EmailAndPhoneFields />
      <ChoiceField
        name="partnershipType"
        label={t("partnershipType")}
        placeholder={t("choose")}
        options={labelOptions(choices.partnershipTypes)}
      />
      <MessageField help={t("partnershipMessageHelp")} />
    </PublicForm>
  );
}

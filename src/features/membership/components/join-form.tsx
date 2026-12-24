"use client";

import { useLocale, useTranslations } from "next-intl";
import { ChoiceField, labelOptions } from "@/core/form/choice-field";
import {
  CheckboxField,
  EmailAndPhoneFields,
  TextArea,
  TextInput,
  TWO_COLUMNS,
} from "@/core/form/fields";
import { PublicForm } from "@/core/form/public-form";
import type { Choices } from "@/core/meta/choices";
import { submitMembershipAction } from "../actions";
import {
  MAX_MOTIVATION,
  MAX_SKILLS,
  membershipDefaults,
  membershipInputSchema,
  type MembershipFormValues,
} from "../schema";

/** Formulaire « Devenir membre ». */
export function JoinForm({ choices }: Readonly<{ choices: Choices }>) {
  const t = useTranslations("Join.form");
  const locale = useLocale();

  return (
    <PublicForm<MembershipFormValues>
      schema={membershipInputSchema}
      defaultValues={membershipDefaults}
      action={(values) => submitMembershipAction(locale, values)}
      errorsNamespace="Join.errors"
      submitLabel={t("submit")}
    >
      <div className={TWO_COLUMNS}>
        <TextInput name="firstName" label={t("firstName")} required />
        <TextInput name="lastName" label={t("lastName")} required />
      </div>
      <EmailAndPhoneFields />
      <div className={TWO_COLUMNS}>
        <ChoiceField
          name="city"
          label={t("city")}
          placeholder={t("choose")}
          options={labelOptions(choices.cities)}
        />
        <TextInput name="profession" label={t("profession")} help={t("professionHelp")} required />
      </div>
      <div className={TWO_COLUMNS}>
        <ChoiceField
          name="interestDomain"
          label={t("interestDomain")}
          placeholder={t("choose")}
          options={labelOptions(choices.interestDomains)}
        />
        <ChoiceField
          name="aiLevel"
          label={t("aiLevel")}
          placeholder={t("choose")}
          options={labelOptions(choices.aiLevels)}
        />
      </div>
      <TextArea name="skills" label={t("skills")} help={t("skillsHelp")} max={MAX_SKILLS} />
      <TextArea
        name="motivation"
        label={t("motivation")}
        help={t("motivationHelp")}
        max={MAX_MOTIVATION}
        rows={5}
        required
      />
      <CheckboxField name="consent" label={t("consent")} help={t("consentHelp")} />
    </PublicForm>
  );
}

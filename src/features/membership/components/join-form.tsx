"use client";

import { useLocale, useTranslations } from "next-intl";
import { ChoiceField } from "@/core/form/choice-field";
import { CheckboxField, TextArea, TextInput, TWO_COLUMNS } from "@/core/form/fields";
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

const options = (values: readonly string[]) => values.map((value) => ({ value, label: value }));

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
      <div className={TWO_COLUMNS}>
        <TextInput name="email" type="email" label={t("email")} required />
        <TextInput name="phone" type="tel" label={t("phone")} help={t("phoneHelp")} />
      </div>
      <div className={TWO_COLUMNS}>
        <ChoiceField
          name="city"
          label={t("city")}
          placeholder={t("choose")}
          options={options(choices.cities)}
        />
        <TextInput name="profession" label={t("profession")} help={t("professionHelp")} required />
      </div>
      <div className={TWO_COLUMNS}>
        <ChoiceField
          name="interestDomain"
          label={t("interestDomain")}
          placeholder={t("choose")}
          options={options(choices.interestDomains)}
        />
        <ChoiceField
          name="aiLevel"
          label={t("aiLevel")}
          placeholder={t("choose")}
          options={options(choices.aiLevels)}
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

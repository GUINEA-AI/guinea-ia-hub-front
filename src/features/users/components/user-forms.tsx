"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { adminRoutes } from "@/config/navigation";
import { AdminFeedback, AdminPageHeader } from "@/core/admin/admin-page";
import { AdminForm } from "@/core/admin/form/admin-form";
import { ChoiceField, labelOptions } from "@/core/form/choice-field";
import { CheckboxField, FormBlock, TextInput, TWO_COLUMNS } from "@/core/form/fields";
import type { ActionState } from "@/core/form/action-state";
import { createUserAction, updateUserAction } from "../actions";
import {
  PASSWORD_MIN_LENGTH,
  toUserUpdateValues,
  userCreateDefaults,
  userCreateSchema,
  userUpdateSchema,
  type User,
  type UserCreateValues,
  type UserUpdateValues,
} from "../schema";

type UserPageProps = { roles: readonly string[] };

/** Page « Nouveau compte ». Le mot de passe est provisoire : la personne le change ensuite. */
export function NewUserPage({ roles }: Readonly<UserPageProps>) {
  const t = useTranslations("Admin.users");
  const locale = useLocale();
  const [feedback, setFeedback] = useState<ActionState>({});

  return (
    <div className="flex max-w-[820px] flex-col">
      <AdminPageHeader
        title={t("newTitle")}
        description={t("newDescription")}
        back={{ href: adminRoutes.users, label: t("back") }}
      />
      <AdminFeedback state={feedback} className="[&>p]:mb-6" />
      <AdminForm<UserCreateValues>
        schema={userCreateSchema}
        defaultValues={userCreateDefaults}
        errorsNamespace="Admin.users.errors"
        onResult={setFeedback}
        submitLabel={{ idle: t("create"), pending: t("creating") }}
        // La création revient à la liste : il n'y a alors pas de résultat.
        onSubmit={({ values }) => createUserAction(locale, values)}
      >
        <FormBlock legend={t("sections.account")}>
          <div className={TWO_COLUMNS}>
            <TextInput name="fullName" label={t("fullName")} required />
            <TextInput name="email" type="email" label={t("email")} required />
          </div>
          <ChoiceField
            name="role"
            label={t("role")}
            placeholder={t("choose")}
            options={labelOptions(roles)}
          />
          <TextInput
            name="password"
            type="password"
            label={t("password")}
            help={t("passwordHelp", { min: PASSWORD_MIN_LENGTH })}
            required
          />
        </FormBlock>
      </AdminForm>
    </div>
  );
}

/** Page d'un compte : nom, rôle et activation. L'e-mail ne change pas. */
export function UserPage({ user, roles }: Readonly<UserPageProps & { user: User }>) {
  const t = useTranslations("Admin.users");
  const locale = useLocale();
  const [feedback, setFeedback] = useState<ActionState>({});

  return (
    <div className="flex max-w-[820px] flex-col">
      <AdminPageHeader
        title={user.fullName}
        description={user.email}
        back={{ href: adminRoutes.users, label: t("back") }}
      />
      <AdminFeedback state={feedback} className="[&>p]:mb-6" />
      <AdminForm<UserUpdateValues>
        schema={userUpdateSchema}
        defaultValues={toUserUpdateValues(user)}
        errorsNamespace="Admin.users.errors"
        onResult={setFeedback}
        onSubmit={(submission) => updateUserAction(locale, user.id, submission)}
      >
        <FormBlock legend={t("sections.account")}>
          <TextInput name="fullName" label={t("fullName")} required />
          <ChoiceField name="role" label={t("role")} options={labelOptions(roles)} />
          <CheckboxField name="isActive" label={t("isActive")} help={t("isActiveHelp")} />
        </FormBlock>
      </AdminForm>
    </div>
  );
}

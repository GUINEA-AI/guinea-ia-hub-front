"use client";

import { RotateCcwIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { buttonLinkVariants } from "@/components/common/button-link";
import { adminRoutes } from "@/config/navigation";
import { AdminFeedback, AdminPageHeader } from "@/core/admin/admin-page";
import { DeleteButton } from "@/core/admin/delete-button";
import { AdminForm } from "@/core/admin/form/admin-form";
import { FormBlock, TextArea, TextInput } from "@/core/form/fields";
import type { ActionState } from "@/core/form/action-state";
import { cn } from "@/lib/utils";
import { createRoleAction, deleteRoleAction, resetRoleAction, updateRoleAction } from "../actions";
import {
  roleInputSchema,
  toRoleFormValues,
  type PermissionInfo,
  type Role,
  type RoleFormValues,
} from "../schema";
import { PermissionsField } from "./permissions-field";

type RoleEditorProps = {
  /** Le rôle modifié ; absent sur la page « Nouveau rôle ». */
  role?: Role;
  catalogue: readonly PermissionInfo[];
};

/** Rétablir les permissions par défaut (rôles prévus) ou supprimer (rôles de l'équipe). */
function RoleActions({
  role,
  onResult,
}: Readonly<{ role: Role; onResult: (state: ActionState) => void }>) {
  const t = useTranslations("Admin.roles");
  const locale = useLocale();
  const [pending, startTransition] = useTransition();

  if (role.isLocked) return null;
  if (role.isSystem) {
    return (
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => onResult(await resetRoleAction(locale, role.id)))
        }
        className={cn(buttonLinkVariants({ variant: "outline", size: "sm" }), "self-start")}
      >
        <RotateCcwIcon aria-hidden className="size-4" />
        {t("reset")}
      </button>
    );
  }
  return (
    <DeleteButton
      label={t("delete")}
      confirmTitle={t("deleteTitle")}
      confirmDescription={t("deleteDescription")}
      onDelete={() => deleteRoleAction(locale, role.id)}
      onResult={onResult}
    />
  );
}

/** Page d'un rôle : nom, description et matrice des permissions. */
export function RoleEditor({ role, catalogue }: Readonly<RoleEditorProps>) {
  const t = useTranslations("Admin.roles");
  const locale = useLocale();
  const [feedback, setFeedback] = useState<ActionState>({});
  const locked = role?.isLocked ?? false;

  return (
    <div className="flex max-w-[820px] flex-col">
      <AdminPageHeader
        title={role?.name ?? t("newTitle")}
        description={role ? t("usersCount", { count: role.usersCount }) : t("newDescription")}
        back={{ href: adminRoutes.roles, label: t("back") }}
        action={role && <RoleActions role={role} onResult={setFeedback} />}
      />
      {locked && <p className="border-primary mb-6 border-l-2 pl-3 text-sm">{t("lockedNote")}</p>}
      <AdminFeedback state={feedback} className="[&>p]:mb-6" />
      <AdminForm<RoleFormValues>
        // Après « Rétablir », les cases repartent des permissions renvoyées par le serveur.
        key={role?.permissions.join(",")}
        schema={roleInputSchema}
        defaultValues={toRoleFormValues(role)}
        errorsNamespace="Admin.roles.errors"
        onResult={setFeedback}
        readOnly={locked}
        submitLabel={role ? undefined : { idle: t("create"), pending: t("creating") }}
        onSubmit={(submission) =>
          role
            ? updateRoleAction(locale, role.id, submission)
            : createRoleAction(locale, submission.values)
        }
      >
        <FormBlock legend={t("sections.identity")} disabled={locked || role?.isSystem}>
          <TextInput
            name="name"
            label={t("name")}
            help={role?.isSystem ? t("systemNote") : undefined}
            required
          />
          <TextArea name="description" label={t("description")} max={255} />
        </FormBlock>
        <FormBlock legend={t("sections.permissions")}>
          <PermissionsField catalogue={catalogue} disabled={locked} />
        </FormBlock>
      </AdminForm>
    </div>
  );
}

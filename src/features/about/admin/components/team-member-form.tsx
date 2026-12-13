"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { AdminFeedback } from "@/core/admin/admin-page";
import { DeleteButton } from "@/core/admin/delete-button";
import { AdminForm } from "@/core/admin/form/admin-form";
import {
  CheckboxField,
  FormBlock,
  TextArea,
  TextInput,
  TWO_COLUMNS,
} from "@/core/admin/form/fields";
import type { ActionState } from "@/core/auth/admin-action";
import { ImageUpload } from "@/core/media/components/image-upload";
import { createTeamMemberAction, deleteTeamMemberAction, updateTeamMemberAction } from "../actions";
import {
  imagePreviewUrl,
  teamMemberInputSchema,
  toTeamMemberFormValues,
  type TeamMemberAdmin,
  type TeamMemberFormValues,
} from "../schema";

type TeamMemberFormProps = {
  /** Le membre modifié ; absent, le formulaire en crée un nouveau. */
  member?: TeamMemberAdmin;
  /** Ordre proposé pour un nouveau membre : à la fin de la liste. */
  nextPosition?: number;
  /** `media:upload` : envoi de la photo depuis l'appareil. */
  canUpload?: boolean;
};

function PhotoField({ canUpload }: Readonly<{ canUpload: boolean }>) {
  const t = useTranslations("Admin.site.team");
  const { setValue } = useFormContext<TeamMemberFormValues>();
  const src = imagePreviewUrl(useWatch<TeamMemberFormValues, "photoUrl">({ name: "photoUrl" }));

  return (
    <>
      {canUpload && (
        <ImageUpload
          onUploaded={(url) =>
            setValue("photoUrl", url, { shouldDirty: true, shouldValidate: true })
          }
        />
      )}
      <TextInput
        name="photoUrl"
        label={t("photoUrl")}
        help={t("photoUrlHelp")}
        placeholder="https://"
      />
      {src && (
        <figure className="flex items-center gap-3">
          {/* Adresse saisie par l'équipe, sur n'importe quel hôte : pas d'optimisation next/image. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="" className="size-16 rounded-full border object-cover" />
          <figcaption className="text-muted-foreground text-sm">{t("photoPreview")}</figcaption>
        </figure>
      )}
    </>
  );
}

/** Fiche d'un membre de l'équipe, nouvelle ou existante. */
export function TeamMemberForm({
  member,
  nextPosition = 0,
  canUpload = false,
}: Readonly<TeamMemberFormProps>) {
  const t = useTranslations("Admin.site.team");
  const locale = useLocale();
  const [feedback, setFeedback] = useState<ActionState>({});

  return (
    <div className="flex max-w-[820px] flex-col gap-6">
      <AdminFeedback state={feedback} />
      <AdminForm<TeamMemberFormValues>
        schema={teamMemberInputSchema}
        defaultValues={toTeamMemberFormValues(member, nextPosition)}
        errorsNamespace="Admin.site.errors"
        onResult={setFeedback}
        submitLabel={member ? undefined : { idle: t("create"), pending: t("creating") }}
        onSubmit={({ values }) =>
          member
            ? updateTeamMemberAction(locale, member.id, { values })
            : createTeamMemberAction(locale, { values })
        }
      >
        <FormBlock legend={t("sections.identity")}>
          <div className={TWO_COLUMNS}>
            <TextInput name="fullName" label={t("fullName")} required />
            <TextInput
              name="positionTitle"
              label={t("positionTitle")}
              help={t("positionTitleHelp")}
              required
            />
          </div>
          <TextInput name="team" label={t("teamName")} />
          <TextArea name="shortBio" label={t("shortBio")} max={500} />
          <TextInput
            name="linkedinUrl"
            type="url"
            label={t("linkedinUrl")}
            placeholder="https://"
          />
          <PhotoField canUpload={canUpload} />
        </FormBlock>
        <FormBlock legend={t("sections.display")}>
          <TextInput
            name="position"
            type="number"
            min={0}
            label={t("position")}
            help={t("positionHelp")}
          />
          <CheckboxField name="isVisible" label={t("isVisible")} help={t("isVisibleHelp")} />
        </FormBlock>
      </AdminForm>
      {member && (
        <div className="border-t pt-6">
          <DeleteButton
            label={t("delete")}
            confirmTitle={t("deleteTitle")}
            confirmDescription={t("deleteDescription")}
            onDelete={() => deleteTeamMemberAction(locale, member.id)}
            onResult={setFeedback}
          />
        </div>
      )}
    </div>
  );
}

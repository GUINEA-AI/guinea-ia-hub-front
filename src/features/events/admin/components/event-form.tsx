"use client";

import { useLocale, useTranslations } from "next-intl";
import { useWatch } from "react-hook-form";
import { AdminForm } from "@/core/admin/form/admin-form";
import { CoverBlock, SeoBlock } from "@/core/admin/form/content-blocks";
import { ChoiceField } from "@/core/admin/form/choice-field";
import {
  CheckboxField,
  FormBlock,
  RichTextField,
  TextArea,
  TextInput,
  TWO_COLUMNS,
} from "@/core/admin/form/fields";
import type { ActionState } from "@/core/auth/admin-action";
import { eventCategorySchema, eventFormatSchema, registrationModeSchema } from "../../schema";
import { createEventAction, updateEventAction } from "../actions";
import {
  eventInputSchema,
  MAX_SUMMARY,
  toEventFormValues,
  type EventAdmin,
  type EventFormValues,
} from "../schema";
import { SpeakersField } from "./speakers-field";

// Formulaire d'un événement, pour la création comme pour la modification : les blocs propres aux
// événements, posés sur le socle commun du back-office (`AdminForm`), qui valide avec le même schéma
// que le serveur et affiche ses erreurs sous le champ qu'elles concernent.

type EventFormProps = {
  /** L'événement modifié ; absent, le formulaire en crée un nouveau. */
  event?: EventAdmin;
  /** Sans `events:write` : champs désactivés et pas de bouton Enregistrer. */
  readOnly?: boolean;
  /** `media:upload` : bouton « Choisir une image » pour la couverture. */
  canUpload?: boolean;
  /** Résultat de chaque envoi, pour la région `aria-live` de la page. */
  onResult: (state: ActionState) => void;
};

function InfoBlock({ readOnly }: Readonly<{ readOnly: boolean }>) {
  const t = useTranslations("Admin.events.form");

  return (
    <FormBlock legend={t("sections.info")} disabled={readOnly}>
      <TextInput name="title" label={t("title")} required />
      <TextArea name="summary" label={t("summary")} help={t("summaryHelp")} max={MAX_SUMMARY} />
      <div className={TWO_COLUMNS}>
        <ChoiceField
          name="category"
          label={t("category")}
          placeholder={t("categoryPlaceholder")}
          options={eventCategorySchema.options.map((value) => ({ value, label: value }))}
          disabled={readOnly}
        />
        <TextInput name="organizer" label={t("organizer")} required />
      </div>
      <CheckboxField name="isFeatured" label={t("isFeatured")} help={t("isFeaturedHelp")} />
    </FormBlock>
  );
}

function ScheduleBlock({ readOnly }: Readonly<{ readOnly: boolean }>) {
  const t = useTranslations("Admin.events.form");

  return (
    <FormBlock legend={t("sections.schedule")} disabled={readOnly}>
      <div className={TWO_COLUMNS}>
        <TextInput
          name="startsAt"
          type="datetime-local"
          label={t("startsAt")}
          help={t("timeZoneHelp")}
          required
        />
        <TextInput name="endsAt" type="datetime-local" label={t("endsAt")} help={t("endsAtHelp")} />
      </div>
      <div className={TWO_COLUMNS}>
        <ChoiceField
          name="format"
          label={t("format")}
          options={eventFormatSchema.codes.map((value) => ({
            value,
            label: t(`formats.${value}`),
          }))}
          disabled={readOnly}
        />
        <TextInput name="location" label={t("location")} help={t("locationHelp")} />
      </div>
    </FormBlock>
  );
}

function RegistrationBlock({ readOnly }: Readonly<{ readOnly: boolean }>) {
  const t = useTranslations("Admin.events.form");
  // Les champs inutiles au mode choisi sont masqués ; le schéma ne les envoie pas.
  const mode = useWatch<EventFormValues, "registrationMode">({ name: "registrationMode" });

  return (
    <FormBlock legend={t("sections.registration")} disabled={readOnly}>
      <div className={TWO_COLUMNS}>
        <ChoiceField
          name="registrationMode"
          label={t("registrationMode")}
          options={registrationModeSchema.codes.map((value) => ({
            value,
            label: t(`registrationModes.${value}`),
          }))}
          disabled={readOnly}
        />
        {mode === "external" && (
          <TextInput
            name="registrationUrl"
            type="url"
            label={t("registrationUrl")}
            placeholder="https://"
            required
          />
        )}
        {mode === "internal" && (
          <TextInput
            name="capacity"
            type="number"
            label={t("capacity")}
            help={t("capacityHelp")}
            min={1}
          />
        )}
      </div>
    </FormBlock>
  );
}

function DescriptionBlock({ readOnly }: Readonly<{ readOnly: boolean }>) {
  const t = useTranslations("Admin.events.form");
  return (
    <FormBlock legend={t("sections.description")} disabled={readOnly}>
      <RichTextField name="description" label={t("description")} readOnly={readOnly} />
    </FormBlock>
  );
}

export function EventForm({
  event,
  readOnly = false,
  canUpload = false,
  onResult,
}: Readonly<EventFormProps>) {
  const t = useTranslations("Admin.events.form");
  const locale = useLocale();

  return (
    <AdminForm<EventFormValues>
      schema={eventInputSchema}
      defaultValues={toEventFormValues(event)}
      errorsNamespace="Admin.events.errors"
      onResult={onResult}
      readOnly={readOnly}
      submitLabel={event ? undefined : { idle: t("create"), pending: t("creating") }}
      // La création redirige vers la page de l'événement : il n'y a alors pas de résultat.
      onSubmit={({ values, dirty }) =>
        event
          ? updateEventAction(locale, event.id, {}, { values, dirty })
          : createEventAction(locale, {}, values)
      }
    >
      <InfoBlock readOnly={readOnly} />
      <ScheduleBlock readOnly={readOnly} />
      <RegistrationBlock readOnly={readOnly} />
      <FormBlock legend={t("sections.speakers")} disabled={readOnly}>
        <SpeakersField readOnly={readOnly} />
      </FormBlock>
      <DescriptionBlock readOnly={readOnly} />
      <CoverBlock readOnly={readOnly} canUpload={canUpload} help={t("coverHelp")} />
      <SeoBlock
        readOnly={readOnly}
        titleHelp={t("metaTitleHelp")}
        descriptionHelp={t("metaDescriptionHelp")}
      />
    </AdminForm>
  );
}

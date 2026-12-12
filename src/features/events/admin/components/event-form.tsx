"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useTransition, type ReactNode } from "react";
import {
  Controller,
  FormProvider,
  useForm,
  useFormContext,
  useWatch,
  type FieldPath,
} from "react-hook-form";
import { buttonLinkVariants } from "@/components/common/button-link";
import { FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { mediaUrlSchema } from "@/core/api/types";
import type { ActionState } from "@/core/auth/admin-action";
import { ImageUpload } from "@/features/media/components/image-upload";
import { cn } from "@/lib/utils";
import { eventCategorySchema, eventFormatSchema, registrationModeSchema } from "../../schema";
import { createEventAction, updateEventAction } from "../actions";
import {
  eventInputSchema,
  isImageUrl,
  MAX_LENGTHS,
  toEventFormValues,
  type EventAdmin,
  type EventFormValues,
} from "../schema";
import { ChoiceField } from "./choice-field";
import { CONTROL_CLASS, FormField, SERVER_ERROR } from "./form-field";
import { RichTextEditor } from "./rich-text-editor";
import { SpeakersField } from "./speakers-field";
import { UnsavedChangesGuard } from "./unsaved-changes-guard";

// Formulaire d'un événement, pour la création comme pour la modification. Le navigateur valide avec
// le même schéma que le serveur (`eventInputSchema`) et envoie les valeurs brutes : l'action les
// valide de nouveau. Les erreurs du serveur s'affichent sous le champ qu'elles concernent.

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

function Block({
  legend,
  disabled,
  children,
}: Readonly<{ legend: string; disabled: boolean; children: ReactNode }>) {
  return (
    <FieldSet disabled={disabled} className="gap-5 border-t pt-6">
      <FieldLegend className="mb-1 text-lg font-bold">{legend}</FieldLegend>
      {children}
    </FieldSet>
  );
}

const TWO_COLUMNS = "grid gap-5 sm:grid-cols-2";

type FieldProps = Omit<React.ComponentProps<typeof FormField>, "children">;

/** Un champ texte simple, enregistré auprès du formulaire. */
function TextInput({
  name,
  type = "text",
  placeholder,
  min,
  ...field
}: Readonly<FieldProps & { type?: string; placeholder?: string; min?: number }>) {
  const { register } = useFormContext<EventFormValues>();
  return (
    <FormField name={name} {...field}>
      {(props) => (
        <Input
          {...props}
          {...register(name)}
          type={type}
          placeholder={placeholder}
          min={min}
          className={CONTROL_CLASS}
        />
      )}
    </FormField>
  );
}

/** Un texte long avec compteur. */
function TextArea({ name, max, ...field }: Readonly<Omit<FieldProps, "max"> & { max: number }>) {
  const { register } = useFormContext<EventFormValues>();
  return (
    <FormField name={name} max={max} {...field}>
      {(props) => <Textarea {...props} {...register(name)} rows={3} className="bg-card" />}
    </FormField>
  );
}

function InfoBlock({ readOnly }: Readonly<{ readOnly: boolean }>) {
  const t = useTranslations("Admin.events.form");
  const { register } = useFormContext<EventFormValues>();

  return (
    <Block legend={t("sections.info")} disabled={readOnly}>
      <TextInput name="title" label={t("title")} required />
      <TextArea
        name="summary"
        label={t("summary")}
        help={t("summaryHelp")}
        max={MAX_LENGTHS.summary}
      />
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
      <div className="flex items-start gap-3">
        <input
          id="isFeatured"
          type="checkbox"
          aria-describedby="isFeatured-help"
          {...register("isFeatured")}
          className="accent-primary mt-0.5 size-5 shrink-0"
        />
        <div className="flex flex-col gap-0.5">
          <label htmlFor="isFeatured" className="text-sm font-medium">
            {t("isFeatured")}
          </label>
          <p id="isFeatured-help" className="text-muted-foreground text-sm">
            {t("isFeaturedHelp")}
          </p>
        </div>
      </div>
    </Block>
  );
}

function ScheduleBlock({ readOnly }: Readonly<{ readOnly: boolean }>) {
  const t = useTranslations("Admin.events.form");

  return (
    <Block legend={t("sections.schedule")} disabled={readOnly}>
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
    </Block>
  );
}

function RegistrationBlock({ readOnly }: Readonly<{ readOnly: boolean }>) {
  const t = useTranslations("Admin.events.form");
  // Les champs inutiles au mode choisi sont masqués ; le schéma ne les envoie pas.
  const mode = useWatch<EventFormValues, "registrationMode">({ name: "registrationMode" });

  return (
    <Block legend={t("sections.registration")} disabled={readOnly}>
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
    </Block>
  );
}

function DescriptionBlock({ readOnly }: Readonly<{ readOnly: boolean }>) {
  const t = useTranslations("Admin.events.form");
  const { control } = useFormContext<EventFormValues>();

  return (
    <Block legend={t("sections.description")} disabled={readOnly}>
      <FormField name="description" label={t("description")} id="description">
        {(props) => (
          <Controller
            control={control}
            name="description"
            render={({ field }) => (
              <RichTextEditor
                id={props.id}
                labelledBy="description-label"
                describedBy={props["aria-describedby"]}
                invalid={props["aria-invalid"]}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                editable={!readOnly}
                ref={field.ref}
              />
            )}
          />
        )}
      </FormField>
    </Block>
  );
}

/** Aperçu de la couverture, quand l'adresse est valide. */
function CoverPreview() {
  const t = useTranslations("Admin.events.form");
  const url = useWatch<EventFormValues, "coverImageUrl">({ name: "coverImageUrl" }).trim();
  const src = isImageUrl(url) ? mediaUrlSchema.safeParse(url).data : undefined;
  if (!src) return null;

  return (
    <figure className="flex flex-col gap-2">
      {/* Adresse saisie par l'équipe, sur n'importe quel hôte : pas d'optimisation next/image. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        className="bg-secondary aspect-[2/1] w-full max-w-md rounded-lg border object-cover"
      />
      <figcaption className="text-muted-foreground text-sm">{t("coverPreview")}</figcaption>
    </figure>
  );
}

function CoverBlock({ readOnly, canUpload }: Readonly<{ readOnly: boolean; canUpload: boolean }>) {
  const t = useTranslations("Admin.events.form");
  const { setValue } = useFormContext<EventFormValues>();

  return (
    <Block legend={t("sections.cover")} disabled={readOnly}>
      {canUpload && !readOnly && (
        <ImageUpload
          onUploaded={(url) =>
            setValue("coverImageUrl", url, { shouldDirty: true, shouldValidate: true })
          }
        />
      )}
      <TextInput
        name="coverImageUrl"
        label={t("coverImageUrl")}
        help={t("coverImageUrlHelp")}
        placeholder="https://"
      />
      <CoverPreview />
    </Block>
  );
}

function SeoBlock({ readOnly }: Readonly<{ readOnly: boolean }>) {
  const t = useTranslations("Admin.events.form");
  return (
    <Block legend={t("sections.seo")} disabled={readOnly}>
      <TextInput
        name="metaTitle"
        label={t("metaTitle")}
        help={t("metaTitleHelp")}
        max={MAX_LENGTHS.metaTitle}
      />
      <TextArea
        name="metaDescription"
        label={t("metaDescription")}
        help={t("metaDescriptionHelp")}
        max={MAX_LENGTHS.metaDescription}
      />
    </Block>
  );
}

export function EventForm({
  event,
  readOnly = false,
  canUpload = false,
  onResult,
}: Readonly<EventFormProps>) {
  const t = useTranslations("Admin");
  const locale = useLocale();
  const [pending, startTransition] = useTransition();
  const form = useForm<EventFormValues, unknown, EventFormValues>({
    // `raw` : l'envoi reçoit les valeurs des champs, que l'action valide et convertit elle-même.
    resolver: zodResolver(eventInputSchema, undefined, { raw: true }),
    defaultValues: toEventFormValues(event),
    mode: "onTouched",
  });
  const { isDirty, dirtyFields } = form.formState;

  const showServerErrors = (fieldErrors: NonNullable<ActionState["fieldErrors"]>) => {
    Object.entries(fieldErrors).forEach(([name, message], index) => {
      form.setError(
        name as FieldPath<EventFormValues>,
        { type: SERVER_ERROR, message },
        { shouldFocus: index === 0 },
      );
    });
  };

  const submit = form.handleSubmit(
    (values) => {
      const dirty = Object.keys(dirtyFields);
      startTransition(async () => {
        // La création redirige vers la page de l'événement : il n'y a alors pas de résultat.
        const result: ActionState | undefined = event
          ? await updateEventAction(locale, event.id, {}, { values, dirty })
          : await createEventAction(locale, {}, values);
        if (!result) return;
        onResult(result);
        if (result.fieldErrors) showServerErrors(result.fieldErrors);
        else if (result.ok) form.reset(values);
      });
    },
    // Le focus va sur le premier champ en erreur (`shouldFocusError`) ; la région annonce le reste.
    () => onResult({ ok: false, message: t("feedback.invalid") }),
  );

  let submitLabel = event ? t("events.form.save") : t("events.form.create");
  if (pending) submitLabel = event ? t("events.form.saving") : t("events.form.creating");

  return (
    <FormProvider {...form}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-8">
        {readOnly && (
          <p className="border-primary border-l-2 pl-3 text-sm">{t("events.form.readOnly")}</p>
        )}
        <InfoBlock readOnly={readOnly} />
        <ScheduleBlock readOnly={readOnly} />
        <RegistrationBlock readOnly={readOnly} />
        <Block legend={t("events.form.sections.speakers")} disabled={readOnly}>
          <SpeakersField readOnly={readOnly} />
        </Block>
        <DescriptionBlock readOnly={readOnly} />
        <CoverBlock readOnly={readOnly} canUpload={canUpload} />
        <SeoBlock readOnly={readOnly} />
        {!readOnly && (
          <div className="bg-background/95 sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center justify-end gap-4 border-t px-4 py-3 backdrop-blur">
            {isDirty && (
              <p className="text-muted-foreground mr-auto text-sm">{t("events.form.unsaved")}</p>
            )}
            <button
              type="submit"
              disabled={pending}
              className={cn(buttonLinkVariants(), "rounded-lg")}
            >
              {submitLabel}
            </button>
          </div>
        )}
      </form>
      {/* Modifications en cours : avertit avant de quitter la page, lien interne compris. */}
      <UnsavedChangesGuard active={isDirty && !readOnly} />
    </FormProvider>
  );
}

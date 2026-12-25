"use client";

import { MailIcon, PhoneIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { ChoiceField } from "@/core/form/choice-field";
import { TextArea } from "@/core/form/fields";
import type { ActionState } from "@/core/form/action-state";
import { formatDate, formatTime } from "@/lib/dates";
import { AdminFeedback, AdminPageHeader } from "../admin-page";
import { AdminForm, type FormSubmission } from "../form/admin-form";
import { MAX_NOTE, toProcessingValues, type ProcessingValues } from "./processing";
import type { z } from "zod";

const LINK = "text-primary inline-flex items-center gap-1.5 underline-offset-4 hover:underline";
const TERM = "text-muted-foreground text-xs font-semibold tracking-wider uppercase";

type RequestDetailProps = {
  title: string;
  back: { href: string; label: string };
  email: string;
  phone: string | null;
  createdAt: string;
  status: string;
  internalNote: string | null;
  badge: ReactNode;
  /** Ce que la personne a indiqué ; les valeurs vides ne s'affichent pas. */
  rows: readonly (readonly [string, string | null])[];
  /** Le texte libre (motivation, message). */
  text: { label: string; value: string };
  /** Statuts proposés, avec leur libellé. */
  statuses: readonly { value: string; label: string }[];
  schema: z.ZodType;
  errorsNamespace: string;
  /** Permission de traiter : sinon, lecture seule. */
  canManage: boolean;
  onSubmit: (submission: FormSubmission<ProcessingValues>) => Promise<ActionState>;
};

/**
 * Page d'une demande reçue (adhésion, message) : coordonnées, ce que la personne a écrit, puis son
 * traitement (statut et note interne).
 */
export function RequestDetail({
  title,
  back,
  email,
  phone,
  createdAt,
  status,
  internalNote,
  badge,
  rows,
  text,
  statuses,
  schema,
  errorsNamespace,
  canManage,
  onSubmit,
}: Readonly<RequestDetailProps>) {
  const t = useTranslations("Admin.request");
  const [feedback, setFeedback] = useState<ActionState>({});

  return (
    <div className="flex max-w-[820px] flex-col">
      <AdminPageHeader title={title} back={back} />
      <div className="flex flex-col gap-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-y py-4">
          {badge}
          <p className="text-muted-foreground text-sm">
            {t("createdAt", { date: formatDate(createdAt), time: formatTime(createdAt) })}
          </p>
        </div>
        <p className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <a href={`mailto:${email}`} className={LINK}>
            <MailIcon aria-hidden className="size-4" />
            {email}
          </a>
          {phone && (
            <a href={`tel:${phone.replaceAll(" ", "")}`} className={LINK}>
              <PhoneIcon aria-hidden className="size-4" />
              {phone}
            </a>
          )}
        </p>
        <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {rows.map(
            ([label, value]) =>
              value && (
                <div key={label}>
                  <dt className={TERM}>{label}</dt>
                  <dd className="mt-1">{value}</dd>
                </div>
              ),
          )}
        </dl>
        <section>
          <h2 className={TERM}>{text.label}</h2>
          <p className="mt-1 leading-relaxed whitespace-pre-line">{text.value}</p>
        </section>
        <section className="flex flex-col gap-4 border-t pt-6">
          <h2 className="text-lg font-bold">{t("processing")}</h2>
          <AdminFeedback state={feedback} />
          <AdminForm<ProcessingValues>
            schema={schema}
            defaultValues={toProcessingValues({ status, internalNote })}
            errorsNamespace={errorsNamespace}
            onResult={setFeedback}
            readOnly={!canManage}
            compact
            onSubmit={onSubmit}
          >
            <fieldset disabled={!canManage} className="flex flex-col gap-5">
              <ChoiceField
                name="status"
                label={t("status")}
                options={statuses}
                disabled={!canManage}
              />
              <TextArea
                name="internalNote"
                label={t("internalNote")}
                help={t("internalNoteHelp")}
                max={MAX_NOTE}
              />
            </fieldset>
          </AdminForm>
        </section>
      </div>
    </div>
  );
}

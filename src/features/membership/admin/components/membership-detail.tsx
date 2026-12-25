"use client";

import { MailIcon, PhoneIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { adminRoutes } from "@/config/navigation";
import { AdminFeedback, AdminPageHeader } from "@/core/admin/admin-page";
import { AdminForm } from "@/core/admin/form/admin-form";
import { ChoiceField } from "@/core/form/choice-field";
import { TextArea } from "@/core/form/fields";
import type { ActionState } from "@/core/form/action-state";
import { formatDate, formatTime } from "@/lib/dates";
import { membershipStatusSchema, type MembershipRequest } from "../../schema";
import { updateMembershipAction } from "../actions";
import {
  MAX_NOTE,
  membershipUpdateSchema,
  toMembershipUpdateValues,
  type MembershipUpdateValues,
} from "../schema";
import { MembershipBadge } from "./membership-badge";

type MembershipDetailProps = {
  request: MembershipRequest;
  /** `membership:manage` : changer le statut et la note. */
  canManage: boolean;
};

const LINK = "text-primary inline-flex items-center gap-1.5 underline-offset-4 hover:underline";

/** Ce que la personne a écrit, en liste de définitions. */
function RequestInfo({ request }: Readonly<{ request: MembershipRequest }>) {
  const t = useTranslations("Admin.membership.detail");
  const rows = [
    [t("city"), request.city],
    [t("profession"), request.profession],
    [t("interestDomain"), request.interestDomain],
    [t("aiLevel"), request.aiLevel],
    [t("skills"), request.skills],
  ] as const;

  return (
    <div className="flex flex-col gap-6">
      <p className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <a href={`mailto:${request.email}`} className={LINK}>
          <MailIcon aria-hidden className="size-4" />
          {request.email}
        </a>
        {request.phone && (
          <a href={`tel:${request.phone.replaceAll(" ", "")}`} className={LINK}>
            <PhoneIcon aria-hidden className="size-4" />
            {request.phone}
          </a>
        )}
      </p>
      <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
        {rows.map(
          ([label, value]) =>
            value && (
              <div key={label}>
                <dt className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
                  {label}
                </dt>
                <dd className="mt-1">{value}</dd>
              </div>
            ),
        )}
      </dl>
      <section>
        <h2 className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
          {t("motivation")}
        </h2>
        <p className="mt-1 leading-relaxed whitespace-pre-line">{request.motivation}</p>
      </section>
    </div>
  );
}

/** Page d'une demande d'adhésion : ce qu'elle contient, puis son traitement. */
export function MembershipDetail({ request, canManage }: Readonly<MembershipDetailProps>) {
  const t = useTranslations("Admin.membership");
  const locale = useLocale();
  const [feedback, setFeedback] = useState<ActionState>({});

  return (
    <div className="flex max-w-[820px] flex-col">
      <AdminPageHeader
        title={`${request.firstName} ${request.lastName}`}
        back={{ href: adminRoutes.memberships, label: t("detail.back") }}
      />
      <div className="flex flex-col gap-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-y py-4">
          <MembershipBadge status={request.status} />
          <p className="text-muted-foreground text-sm">
            {t("detail.createdAt", {
              date: formatDate(request.createdAt),
              time: formatTime(request.createdAt),
            })}
          </p>
        </div>
        <RequestInfo request={request} />
        <section className="flex flex-col gap-4 border-t pt-6">
          <h2 className="text-lg font-bold">{t("detail.processing")}</h2>
          <AdminFeedback state={feedback} />
          <AdminForm<MembershipUpdateValues>
            schema={membershipUpdateSchema}
            defaultValues={toMembershipUpdateValues(request)}
            errorsNamespace="Admin.membership.errors"
            onResult={setFeedback}
            readOnly={!canManage}
            compact
            onSubmit={(submission) => updateMembershipAction(locale, request.id, submission)}
          >
            <fieldset disabled={!canManage} className="flex flex-col gap-5">
              <ChoiceField
                name="status"
                label={t("detail.status")}
                options={membershipStatusSchema.codes.map((value) => ({
                  value,
                  label: t(`statuses.${value}`),
                }))}
                disabled={!canManage}
              />
              <TextArea
                name="internalNote"
                label={t("detail.internalNote")}
                help={t("detail.internalNoteHelp")}
                max={MAX_NOTE}
              />
            </fieldset>
          </AdminForm>
        </section>
      </div>
    </div>
  );
}

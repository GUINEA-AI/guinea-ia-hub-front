"use client";

import { useLocale, useTranslations } from "next-intl";
import { adminRoutes } from "@/config/navigation";
import { RequestDetail } from "@/core/admin/request/request-detail";
import { membershipStatusSchema, type MembershipRequest } from "../../schema";
import { updateMembershipAction } from "../actions";
import { membershipUpdateSchema } from "../schema";
import { MembershipBadge } from "./membership-badge";

type MembershipDetailProps = {
  request: MembershipRequest;
  /** `membership:manage` : changer le statut et la note. */
  canManage: boolean;
};

/** Page d'une demande d'adhésion : ce qu'elle contient, puis son traitement. */
export function MembershipDetail({ request, canManage }: Readonly<MembershipDetailProps>) {
  const t = useTranslations("Admin.membership");
  const locale = useLocale();

  return (
    <RequestDetail
      title={`${request.firstName} ${request.lastName}`}
      back={{ href: adminRoutes.memberships, label: t("detail.back") }}
      email={request.email}
      phone={request.phone}
      createdAt={request.createdAt}
      status={request.status}
      internalNote={request.internalNote}
      badge={<MembershipBadge status={request.status} />}
      rows={[
        [t("detail.city"), request.city],
        [t("detail.profession"), request.profession],
        [t("detail.interestDomain"), request.interestDomain],
        [t("detail.aiLevel"), request.aiLevel],
        [t("detail.skills"), request.skills],
      ]}
      text={{ label: t("detail.motivation"), value: request.motivation }}
      statuses={membershipStatusSchema.codes.map((value) => ({
        value,
        label: t(`statuses.${value}`),
      }))}
      schema={membershipUpdateSchema}
      errorsNamespace="Admin.request.errors"
      canManage={canManage}
      onSubmit={(submission) => updateMembershipAction(locale, request.id, submission)}
    />
  );
}

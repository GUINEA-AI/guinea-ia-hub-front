"use client";

import { useLocale, useTranslations } from "next-intl";
import { adminRoutes } from "@/config/navigation";
import { RequestDetail } from "@/core/admin/request/request-detail";
import { messageStatusSchema, type ContactMessage } from "../../schema";
import { updateMessageAction } from "../actions";
import { messageUpdateSchema } from "../schema";
import { MessageBadge } from "./message-badge";

type MessageDetailProps = {
  message: ContactMessage;
  /** `contact:manage` : changer le statut et la note. */
  canManage: boolean;
};

/** Page d'un message reçu : ce qu'il contient, puis son traitement. */
export function MessageDetail({ message, canManage }: Readonly<MessageDetailProps>) {
  const t = useTranslations("Admin.messages");
  const locale = useLocale();

  return (
    <RequestDetail
      title={message.organization ?? message.fullName}
      back={{ href: adminRoutes.messages, label: t("detail.back") }}
      email={message.email}
      phone={message.phone}
      createdAt={message.createdAt}
      status={message.status}
      internalNote={message.internalNote}
      badge={<MessageBadge status={message.status} />}
      rows={[
        [t("detail.kind"), t(`kinds.${message.kind}`)],
        [t("detail.fullName"), message.organization ? message.fullName : null],
        [t("detail.jobTitle"), message.jobTitle],
        [t("detail.subject"), message.subject],
        [t("detail.partnershipType"), message.partnershipType],
      ]}
      text={{ label: t("detail.message"), value: message.message }}
      statuses={messageStatusSchema.codes.map((value) => ({
        value,
        label: t(`statuses.${value}`),
      }))}
      schema={messageUpdateSchema}
      errorsNamespace="Admin.request.errors"
      canManage={canManage}
      onSubmit={(submission) => updateMessageAction(locale, message.id, submission)}
    />
  );
}

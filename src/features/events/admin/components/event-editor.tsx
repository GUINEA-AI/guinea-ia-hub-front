"use client";

import { useLocale, useTranslations } from "next-intl";
import { adminRoutes } from "@/config/navigation";
import { ContentEditor } from "@/core/admin/content/content-editor";
import { changeEventStatusAction, deleteEventAction } from "../actions";
import type { EventAdmin } from "../schema";
import { EventForm } from "./event-form";

type EventEditorProps = {
  /** L'événement modifié ; absent sur la page « Nouvel événement ». */
  event?: EventAdmin;
  canWrite: boolean;
  canPublish: boolean;
  /** `media:upload` : envoi de l'image de couverture depuis l'appareil. */
  canUpload?: boolean;
  /** `registrations:read` : lien vers les inscrits, en mode « Formulaire interne ». */
  canViewRegistrations?: boolean;
};

/** Page d'un événement du back-office, nouveau ou existant. */
export function EventEditor({
  event,
  canWrite,
  canPublish,
  canUpload = false,
  canViewRegistrations = false,
}: Readonly<EventEditorProps>) {
  const t = useTranslations("Admin.events.editor");
  const locale = useLocale();
  const id = event?.id ?? "";

  return (
    <ContentEditor
      kind="event"
      item={event}
      publicHref={`/evenements/${event?.slug}`}
      extraLink={
        canViewRegistrations && event?.registrationMode === "internal"
          ? { href: adminRoutes.registrations(id), label: t("registrations") }
          : undefined
      }
      back={{ href: adminRoutes.events, label: t("back") }}
      newTitle={t("newTitle")}
      newDescription={t("newDescription")}
      canWrite={canWrite}
      canPublish={canPublish}
      onChange={(action) => changeEventStatusAction(locale, id, action)}
      onDelete={() => deleteEventAction(locale, id)}
    >
      {(onResult) => (
        <EventForm event={event} readOnly={!canWrite} canUpload={canUpload} onResult={onResult} />
      )}
    </ContentEditor>
  );
}

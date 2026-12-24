"use client";

import { ArrowLeftIcon, ExternalLinkIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { adminRoutes } from "@/config/navigation";
import type { ActionState } from "@/core/auth/admin-action";
import { Link } from "@/i18n/navigation";
import { formatDate, formatTime } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { EventAdmin } from "../schema";
import { EventForm } from "./event-form";
import { StatusActions } from "@/core/admin/content/status-actions";
import { StatusBadge } from "@/core/admin/content/status-badge";
import { changeEventStatusAction, deleteEventAction } from "../actions";

type EventEditorProps = {
  /** L'événement modifié ; absent sur la page « Nouvel événement ». */
  event?: EventAdmin;
  canWrite: boolean;
  canPublish: boolean;
  /** `media:upload` : envoi de l'image de couverture depuis l'appareil. */
  canUpload?: boolean;
};

const LINK =
  "text-primary inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline";

/** Où en est l'événement : statut, dernière modification, fiche publique et actions. */
function StatusBar({
  event,
  canWrite,
  canPublish,
  onResult,
}: Readonly<
  Pick<EventEditorProps, "canWrite" | "canPublish"> & {
    event: EventAdmin;
    onResult: (state: ActionState) => void;
  }
>) {
  const t = useTranslations("Admin.events.editor");
  const locale = useLocale();

  return (
    <div className="flex flex-col gap-4 border-y py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <StatusBadge status={event.status} />
        <p className="text-muted-foreground text-sm">
          {t("updatedAt", { date: formatDate(event.updatedAt), time: formatTime(event.updatedAt) })}
        </p>
        {event.status === "published" && (
          <Link
            href={`/evenements/${event.slug}`}
            target="_blank"
            rel="noopener"
            aria-label={t("viewPublicLabel")}
            className={LINK}
          >
            <ExternalLinkIcon aria-hidden className="size-4" />
            {t("viewPublic")}
          </Link>
        )}
      </div>
      <StatusActions
        kind="event"
        item={event}
        canWrite={canWrite}
        canPublish={canPublish}
        onChange={(action) => changeEventStatusAction(locale, event.id, action)}
        onDelete={() => deleteEventAction(locale, event.id)}
        onResult={onResult}
      />
    </div>
  );
}

/**
 * Page d'un événement du back-office, nouveau ou existant : en-tête, barre de statut, message du
 * dernier envoi (région `aria-live`) et formulaire.
 */
export function EventEditor({
  event,
  canWrite,
  canPublish,
  canUpload = false,
}: Readonly<EventEditorProps>) {
  const t = useTranslations("Admin.events.editor");
  const [feedback, setFeedback] = useState<ActionState>({});

  return (
    // Largeur de lecture : des champs étirés sur tout l'écran se remplissent mal.
    <div className="flex max-w-[820px] flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Link href={adminRoutes.events} className={cn(LINK, "self-start")}>
          <ArrowLeftIcon aria-hidden className="size-4" />
          {t("back")}
        </Link>
        <h1 className="text-[28px] leading-tight font-extrabold break-words">
          {event?.title ?? t("newTitle")}
        </h1>
        {!event && <p className="text-muted-foreground max-w-[640px]">{t("newDescription")}</p>}
      </div>
      {event && (
        <StatusBar
          event={event}
          canWrite={canWrite}
          canPublish={canPublish}
          onResult={setFeedback}
        />
      )}
      <div>
        {/* Toujours présente, même vide, pour que les lecteurs d'écran annoncent chaque message. */}
        <div role="status">
          {feedback.message && (
            <p
              className={cn(
                "mb-6 border-l-2 pl-3 text-sm",
                feedback.ok === false ? "border-destructive text-destructive" : "border-primary",
              )}
            >
              {feedback.message}
            </p>
          )}
        </div>
        <EventForm
          event={event}
          readOnly={!canWrite}
          canUpload={canUpload}
          onResult={setFeedback}
        />
      </div>
    </div>
  );
}

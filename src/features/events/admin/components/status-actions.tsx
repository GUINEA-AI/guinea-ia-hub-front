"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { buttonLinkVariants } from "@/components/common/button-link";
import type { ActionState } from "@/core/auth/admin-action";
import { cn } from "@/lib/utils";
import { changeEventStatusAction, deleteEventAction } from "../actions";
import { canDelete, STATUS_ACTIONS, type EventAdmin, type StatusAction } from "../schema";
import { ConfirmDialog } from "@/core/admin/confirm-dialog";

type StatusActionsProps = {
  event: Pick<EventAdmin, "id" | "status" | "publishedAt">;
  /** `events:publish` : publier, dépublier, archiver, remettre en brouillon. */
  canPublish: boolean;
  /** `events:write` : supprimer un brouillon jamais publié. */
  canWrite: boolean;
  onResult: (state: ActionState) => void;
};

type Pending = "archive" | "delete" | null;

/**
 * Les changements de statut permis depuis le statut courant (`STATUS_ACTIONS`) et selon les droits.
 * Archiver et supprimer demandent une confirmation. La page se met à jour après chaque action
 * (`updateTag` renvoie la route rendue de nouveau).
 */
export function StatusActions({
  event,
  canPublish,
  canWrite,
  onResult,
}: Readonly<StatusActionsProps>) {
  const t = useTranslations("Admin");
  const locale = useLocale();
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState<Pending>(null);
  const actions = canPublish ? STATUS_ACTIONS[event.status] : [];
  const deletable = canWrite && canDelete(event);
  if (actions.length === 0 && !deletable) return null;

  const change = (action: StatusAction) =>
    startTransition(async () => onResult(await changeEventStatusAction(locale, event.id, action)));

  const remove = () =>
    startTransition(async () => {
      // La suppression réussie redirige vers la liste : il n'y a alors pas de résultat.
      const result: ActionState | undefined = await deleteEventAction(locale, event.id);
      if (result) onResult(result);
    });

  return (
    <div role="group" aria-label={t("actions.label")} className="flex flex-wrap gap-2">
      {actions.map((action) => (
        <button
          key={action}
          type="button"
          disabled={pending}
          onClick={() => (action === "archive" ? setConfirming("archive") : change(action))}
          className={buttonLinkVariants({
            variant: action === "publish" ? "primary" : "outline",
            size: "sm",
          })}
        >
          {t(`actions.${action}`)}
        </button>
      ))}
      {deletable && (
        <button
          type="button"
          disabled={pending}
          onClick={() => setConfirming("delete")}
          className={cn(
            buttonLinkVariants({ variant: "outline", size: "sm" }),
            "text-destructive hover:border-destructive hover:text-destructive",
          )}
        >
          {t("actions.delete")}
        </button>
      )}
      <ConfirmDialogs
        confirming={confirming}
        onClose={() => setConfirming(null)}
        onArchive={() => change("archive")}
        onDelete={remove}
      />
    </div>
  );
}

function ConfirmDialogs({
  confirming,
  onClose,
  onArchive,
  onDelete,
}: Readonly<{
  confirming: Pending;
  onClose: () => void;
  onArchive: () => void;
  onDelete: () => void;
}>) {
  const t = useTranslations("Admin");
  const close = (open: boolean) => {
    if (!open) onClose();
  };

  return (
    <>
      <ConfirmDialog
        open={confirming === "archive"}
        onOpenChange={close}
        title={t("confirm.archiveTitle")}
        description={t("confirm.archiveDescription")}
        confirmLabel={t("actions.archive")}
        onConfirm={onArchive}
      />
      <ConfirmDialog
        open={confirming === "delete"}
        onOpenChange={close}
        title={t("confirm.deleteTitle")}
        description={t("confirm.deleteDescription")}
        confirmLabel={t("confirm.deleteConfirm")}
        onConfirm={onDelete}
        destructive
      />
    </>
  );
}

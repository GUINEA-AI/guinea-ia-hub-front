"use client";

import { Trash2Icon } from "lucide-react";
import { useState, useTransition } from "react";
import { buttonLinkVariants } from "@/components/common/button-link";
import type { ActionState } from "@/core/auth/admin-action";
import { cn } from "@/lib/utils";
import { ConfirmDialog } from "./confirm-dialog";

type DeleteButtonProps = {
  label: string;
  confirmTitle: string;
  confirmDescription: string;
  /** Appelle la Server Action ; `undefined` quand elle redirige vers la liste. */
  onDelete: () => Promise<ActionState | undefined>;
  onResult: (state: ActionState) => void;
  /** Bouton discret (icône et libellé masqué), pour une ligne de liste. */
  compact?: boolean;
};

/** Bouton « Supprimer » avec confirmation, pour toute ressource du back-office. */
export function DeleteButton({
  label,
  confirmTitle,
  confirmDescription,
  onDelete,
  onResult,
  compact = false,
}: Readonly<DeleteButtonProps>) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const remove = () =>
    startTransition(async () => {
      const result = await onDelete();
      if (result) onResult(result);
    });

  return (
    <>
      <button
        type="button"
        disabled={pending}
        onClick={() => setOpen(true)}
        className={cn(
          buttonLinkVariants({ variant: compact ? "ghost" : "outline" }),
          "text-destructive rounded-lg",
          compact && "size-10 px-0",
        )}
      >
        <Trash2Icon aria-hidden className="size-4" />
        <span className={cn(compact && "sr-only")}>{label}</span>
      </button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={confirmTitle}
        description={confirmDescription}
        confirmLabel={label}
        onConfirm={remove}
        destructive
      />
    </>
  );
}

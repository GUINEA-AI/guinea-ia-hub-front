"use client";

import { useTranslations } from "next-intl";
import { useRef } from "react";
import { buttonLinkVariants } from "@/components/common/button-link";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
  /** Action irréversible : bouton rouge. */
  destructive?: boolean;
  /** Libellé du bouton qui renonce ; « Annuler » par défaut. */
  cancelLabel?: string;
};

/** Confirmation d'une action lourde (archiver, supprimer, quitter). Le focus part sur l'option sûre. */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
  destructive = false,
  cancelLabel,
}: Readonly<ConfirmDialogProps>) {
  const t = useTranslations("Admin.confirm");
  const cancelRef = useRef<HTMLButtonElement>(null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} initialFocus={cancelRef} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose
            ref={cancelRef}
            className={buttonLinkVariants({ variant: "outline", size: "sm" })}
          >
            {cancelLabel ?? t("cancel")}
          </DialogClose>
          <button
            type="button"
            onClick={() => {
              onOpenChange(false);
              onConfirm();
            }}
            className={cn(
              buttonLinkVariants({ size: "sm" }),
              destructive && "bg-destructive hover:bg-destructive/90 text-white",
            )}
          >
            {confirmLabel}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
